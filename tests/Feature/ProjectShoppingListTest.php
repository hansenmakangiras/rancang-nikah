<?php

namespace Tests\Feature;

use App\Models\CulturalPreset;
use App\Models\Project;
use App\Models\User;
use App\Services\MarketShoppingListPdfService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;

class ProjectShoppingListTest extends TestCase
{
    use RefreshDatabase;

    public function test_paid_project_owner_can_download_the_project_shopping_list(): void
    {
        $owner = User::factory()->create();
        $project = $this->createProjectFor($owner, isPaid: true);
        $this->createRecipeFor($project->cultural_preset_id);
        $filePath = tempnam(storage_path('framework/testing'), 'project-market-list-');
        $this->assertNotFalse($filePath);
        file_put_contents($filePath, 'PDF fixture');

        $this->mock(MarketShoppingListPdfService::class)
            ->shouldReceive('generate')
            ->once()
            ->withArgs(fn (array $calculation): bool => $calculation['preset_name'] === 'Preset Proyek'
                && $calculation['target_portions'] === 200
                && $calculation['shopping_phases']['dry_h_minus_2']['items'][0]['name'] === 'Beras'
            )
            ->andReturn($filePath);

        try {
            $this->actingAs($owner)
                ->get(route('projects.market-shopping-list.pdf', $project))
                ->assertOk()
                ->assertDownload('daftar-belanja-pasar-preset-proyek.pdf');
        } finally {
            if (file_exists($filePath)) {
                unlink($filePath);
            }
        }
    }

    public function test_unpaid_project_redirects_to_checkout_without_generating_a_pdf(): void
    {
        $owner = User::factory()->create();
        $project = $this->createProjectFor($owner, isPaid: false);

        $this->mock(MarketShoppingListPdfService::class)->shouldNotReceive('generate');

        $this->actingAs($owner)
            ->get(route('projects.market-shopping-list.pdf', $project))
            ->assertRedirect(route('projects.checkout.show', $project));
    }

    public function test_another_user_cannot_download_a_paid_project_shopping_list(): void
    {
        $project = $this->createProjectFor(User::factory()->create(), isPaid: true);
        $this->createRecipeFor($project->cultural_preset_id);

        $this->mock(MarketShoppingListPdfService::class)->shouldNotReceive('generate');

        $this->actingAs(User::factory()->create())
            ->get(route('projects.market-shopping-list.pdf', $project))
            ->assertForbidden();
    }

    public function test_public_calculator_pdf_route_is_not_available(): void
    {
        $this->get('/kalkulator/belanja-pasar.pdf?cultural_preset_id=1&invitation_count=100&catering_mode=self_cook')
            ->assertNotFound();
    }

    private function createRecipeFor(int $presetId): void
    {
        $recipe = CulturalPreset::query()->findOrFail($presetId)->recipes()->create([
            'name' => 'Nasi putih',
            'category' => 'staple',
            'cooking_mode' => 'self_cook',
            'base_portions' => 100,
        ]);
        $recipe->ingredients()->create([
            'name' => 'Beras',
            'quantity_per_base' => 10,
            'unit' => 'kg',
            'shopping_phase' => 'dry_h_minus_2',
            'estimated_unit_price' => 2000,
        ]);
    }

    private function createProjectFor(User $owner, bool $isPaid): Project
    {
        $preset = CulturalPreset::query()->create([
            'name' => 'Preset Proyek',
            'slug' => 'preset-'.Str::lower(Str::random(8)),
            'guest_multiplier' => 2,
            'is_active' => true,
        ]);

        return $owner->projects()->create([
            'cultural_preset_id' => $preset->id,
            'concept_type' => 'adat',
            'catering_mode' => 'self_cook',
            'slug' => 'project-'.Str::lower(Str::random(12)),
            'groom_full_name' => 'Nama Mempelai Pria',
            'groom_nickname' => 'Pria',
            'groom_parents' => 'Orang Tua Pria',
            'bride_full_name' => 'Nama Mempelai Wanita',
            'bride_nickname' => 'Wanita',
            'bride_parents' => 'Orang Tua Wanita',
            'invitation_count' => 100,
            'estimated_portions' => 200,
            'event_date' => now()->addMonth()->toDateString(),
            'onboarding_step' => 4,
            'onboarding_completed_at' => now(),
            'is_paid' => $isPaid,
        ]);
    }
}
