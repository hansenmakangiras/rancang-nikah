<?php

namespace Tests\Feature;

use App\Models\CulturalPreset;
use App\Models\Project;
use App\Models\ProjectGuest;
use App\Models\User;
use App\Services\InvitationPdfService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class InvitationGeneratorTest extends TestCase
{
    use RefreshDatabase;

    public function test_project_owner_can_view_invitation_generator_and_update_theme_and_quick_fields(): void
    {
        $owner = User::factory()->create();
        $project = $this->createProjectFor($owner);
        $guest = $project->guests()->create([
            'name' => 'H. Syamsuddin',
            'phone' => '08123456789',
            'pax_count' => 2,
        ]);

        $this->actingAs($owner)
            ->get(route('projects.invitations.show', $project))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('project-invitations')
                ->where('project.invitation_theme', 'lontara-marun')
                ->where('guests.0.id', $guest->id)
                ->where('canEdit', true)
            );

        $this->actingAs($owner)
            ->patch(route('projects.invitations.update', $project), [
                'invitation_theme' => 'lipak-sabbe-zamrud',
                'co_hosts' => "H. Andi Mappanyukki\nKeluarga Besar Bone",
                'maps_url' => 'https://maps.app.goo.gl/UpperhillsMakassar',
            ])
            ->assertRedirect(route('projects.invitations.show', $project));

        $this->assertDatabaseHas('projects', [
            'id' => $project->id,
            'invitation_theme' => 'lipak-sabbe-zamrud',
            'maps_url' => 'https://maps.app.goo.gl/UpperhillsMakassar',
        ]);
    }

    public function test_viewer_cannot_update_invitation_settings_and_outsider_is_forbidden(): void
    {
        $owner = User::factory()->create();
        $viewer = User::factory()->create();
        $outsider = User::factory()->create();
        $project = $this->createProjectFor($owner);

        $project->members()->create([
            'user_id' => $viewer->id,
            'invited_by' => $owner->id,
            'invited_email' => $viewer->email,
            'role' => 'viewer',
            'accepted_at' => now(),
        ]);

        $this->actingAs($viewer)
            ->get(route('projects.invitations.show', $project))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('canEdit', false)
            );

        $this->actingAs($viewer)
            ->patch(route('projects.invitations.update', $project), [
                'invitation_theme' => 'modern-minimalis',
            ])
            ->assertForbidden();

        $this->actingAs($outsider)
            ->get(route('projects.invitations.show', $project))
            ->assertForbidden();
    }

    public function test_owner_can_download_themed_a4_landscape_pdf_and_unpaid_redirects_to_checkout(): void
    {
        $owner = User::factory()->create();
        $project = $this->createProjectFor($owner);
        $guest = $project->guests()->create([
            'name' => 'Drs. Hasanuddin',
            'phone' => '08123456789',
            'pax_count' => 2,
        ]);

        $filePath = tempnam(storage_path('framework/testing'), 'gen-inv-');
        $this->assertNotFalse($filePath);
        file_put_contents($filePath, 'PDF generator fixture');

        $this->mock(InvitationPdfService::class)
            ->shouldReceive('generateForProject')
            ->once()
            ->withArgs(function (
                Project $generatedProject,
                ?ProjectGuest $generatedGuest,
                string $format,
                ?string $theme,
                ?string $orientation,
            ) use ($project, $guest): bool {
                return $generatedProject->is($project)
                    && $generatedGuest?->is($guest)
                    && $format === 'A4'
                    && $theme === 'lipak-sabbe-zamrud'
                    && $orientation === 'landscape';
            })
            ->andReturn($filePath);

        try {
            $this->actingAs($owner)
                ->get(route('projects.invitations.pdf', $project).'?format=A4&orientation=landscape&theme=lipak-sabbe-zamrud&guest_id='.$guest->id)
                ->assertOk()
                ->assertDownload('undangan-'.$project->slug.'-A4.pdf');
        } finally {
            if (file_exists($filePath)) {
                unlink($filePath);
            }
        }

        $project->forceFill(['is_paid' => false])->save();

        $this->actingAs($owner)
            ->get(route('projects.invitations.pdf', $project).'?format=A4')
            ->assertRedirect(route('projects.checkout.show', $project));
    }

    public function test_themed_print_blade_view_renders_general_landscape_2up_with_cut_guide(): void
    {
        $project = $this->createProjectFor(User::factory()->create());
        $project->forceFill([
            'invitation_theme' => 'lipak-sabbe-zamrud',
            'co_hosts' => 'Keluarga Besar Bone',
        ])->save();
        $project->load('events');

        $html = view('prints.invitation-print', [
            'project' => $project,
            'guest' => null,
            'mapsQrSvg' => '<svg>maps</svg>',
            'rsvpQrSvg' => '<svg>rsvp</svg>',
            'format' => 'A4',
            'paper' => ['width' => 297, 'height' => 210, 'copies' => 2, 'landscape' => true],
            'theme' => 'lipak-sabbe-zamrud',
        ])->render();

        $this->assertStringContainsString('GARIS POTONG', $html);
        $this->assertStringContainsString('#0F5132', $html);
        $this->assertStringContainsString('Keluarga Besar Bone', $html);
        $this->assertStringNotContainsString('Kepada ', $html);
    }

    private function createProjectFor(User $owner): Project
    {
        $preset = CulturalPreset::query()->create([
            'name' => 'Adat Bugis',
            'slug' => 'preset-'.Str::lower(Str::random(8)),
            'guest_multiplier' => 2.5,
        ]);

        return $owner->projects()->create([
            'cultural_preset_id' => $preset->id,
            'concept_type' => 'adat',
            'catering_mode' => 'self_cook',
            'slug' => 'project-'.Str::lower(Str::random(12)),
            'groom_full_name' => 'Andi Fajar Pratama',
            'groom_nickname' => 'Fajar',
            'groom_parents' => 'H. Andi Baso & Hj. Rosmawati',
            'bride_full_name' => 'Sitti Aisyah Nurul',
            'bride_nickname' => 'Aisyah',
            'bride_parents' => 'H. Daeng Ngalle & Hj. Halimah',
            'invitation_count' => 120,
            'estimated_portions' => 300,
            'event_date' => now()->addMonth()->toDateString(),
            'venue_name' => 'Upperhills Convention Hall, Makassar',
            'onboarding_step' => 4,
            'onboarding_completed_at' => now(),
            'is_paid' => true,
        ]);
    }
}
