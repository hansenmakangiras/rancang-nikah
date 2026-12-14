<?php

namespace Tests\Feature;

use App\Models\CulturalPreset;
use App\Models\Project;
use App\Models\User;
use App\Services\BudgetReportPdfService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class BudgetTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_from_a_project_budget(): void
    {
        $project = $this->createProjectFor(User::factory()->create());

        $this->get(route('projects.budget.show', $project))
            ->assertRedirect(route('login'));
    }

    public function test_project_owner_can_view_their_empty_budget_and_cash_ledger(): void
    {
        $owner = User::factory()->create();
        $project = $this->createProjectFor($owner);
        $this->actingAs($owner);

        $this->get(route('projects.budget.show', $project))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('budget')
                ->where('project.id', $project->id)
                ->where('summary.income', 0)
                ->where('summary.expenses', 0)
                ->where('summary.balance', 0)
                ->has('budgetItems', 0)
                ->has('cashEntries.data', 0)
            );
    }

    public function test_users_cannot_view_another_users_project_budget(): void
    {
        $project = $this->createProjectFor(User::factory()->create());

        $this->actingAs(User::factory()->create())
            ->get(route('projects.budget.show', $project))
            ->assertForbidden();
    }

    public function test_dashboard_links_to_the_authenticated_users_project_budget(): void
    {
        $owner = User::factory()->create();
        $project = $this->createProjectFor($owner);
        $this->createProjectFor(User::factory()->create());

        $this->actingAs($owner)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard')
                ->has('projects', 1)
                ->where('projects.0.id', $project->id)
                ->where('projects.0.href', route('projects.summary.show', $project))
                ->where('projects.0.complete', true)
            );
    }

    public function test_project_owner_can_add_a_budget_item(): void
    {
        $owner = User::factory()->create();
        $project = $this->createProjectFor($owner);
        $this->actingAs($owner);

        $this->post(route('projects.budget.items.store', $project), [
            'category' => 'gedung_dekorasi',
            'item_name' => 'Sewa gedung',
            'estimated_amount' => 45000000,
        ])->assertRedirect(route('projects.budget.show', $project));

        $this->assertDatabaseHas('project_budget_items', [
            'project_id' => $project->id,
            'category' => 'gedung_dekorasi',
            'item_name' => 'Sewa gedung',
            'estimated_amount' => 45000000,
            'actual_amount' => 0,
        ]);
    }

    public function test_project_owner_can_record_income(): void
    {
        $owner = User::factory()->create();
        $project = $this->createProjectFor($owner);
        $this->actingAs($owner);

        $this->post(route('projects.budget.transactions.store', $project), [
            'type' => 'income',
            'source' => 'dui_menre',
            'description' => 'Dana dari keluarga',
            'amount' => 25000000,
            'occurred_on' => now()->toDateString(),
        ])->assertRedirect(route('projects.budget.show', $project));

        $this->assertDatabaseHas('project_cash_entries', [
            'project_id' => $project->id,
            'type' => 'income',
            'source' => 'dui_menre',
            'amount' => 25000000,
        ]);
    }

    public function test_passolo_cash_is_saved_as_guest_gift_and_cash_income(): void
    {
        $owner = User::factory()->create();
        $project = $this->createProjectFor($owner);
        $this->actingAs($owner);

        $this->post(route('projects.budget.passolo.store', $project), [
            'guest_name' => 'Nadia dan keluarga',
            'gift_type' => 'cash',
            'amount' => 1500000,
            'description' => 'Dari keluarga mempelai',
            'received_on' => now()->toDateString(),
        ])->assertRedirect(route('projects.budget.show', $project));

        $this->assertDatabaseHas('project_guest_gifts', [
            'project_id' => $project->id,
            'guest_name' => 'Nadia dan keluarga',
            'gift_type' => 'cash',
            'amount' => 1500000,
        ]);
        $this->assertDatabaseHas('project_guests', [
            'project_id' => $project->id,
            'name' => 'Nadia dan keluarga',
            'gift_amount' => 1500000,
        ]);
        $this->assertDatabaseHas('project_cash_entries', [
            'project_id' => $project->id,
            'source' => 'passolo',
            'type' => 'income',
            'amount' => 1500000,
        ]);

        $this->get(route('projects.budget.show', $project))
            ->assertInertia(fn (Assert $page) => $page
                ->where('summary.income', 1500000)
                ->where('guestGifts.0.guest_name', 'Nadia dan keluarga')
            );
    }

    public function test_passolo_item_is_saved_without_inflating_cash_balance(): void
    {
        $owner = User::factory()->create();
        $project = $this->createProjectFor($owner);
        $this->actingAs($owner);

        $this->post(route('projects.budget.passolo.store', $project), [
            'guest_name' => 'Keluarga mempelai',
            'gift_type' => 'item',
            'description' => 'Kain tenun',
            'received_on' => now()->toDateString(),
        ])->assertRedirect(route('projects.budget.show', $project));

        $this->assertDatabaseHas('project_guest_gifts', [
            'project_id' => $project->id,
            'guest_name' => 'Keluarga mempelai',
            'gift_type' => 'item',
            'amount' => null,
            'description' => 'Kain tenun',
        ]);
        $this->assertDatabaseHas('project_guests', [
            'project_id' => $project->id,
            'name' => 'Keluarga mempelai',
            'gift_notes' => 'Kain tenun',
        ]);
        $this->assertDatabaseCount('project_cash_entries', 0);
    }

    public function test_only_the_project_owner_can_record_passolo_or_download_its_report(): void
    {
        $project = $this->createProjectFor(User::factory()->create());
        $this->actingAs(User::factory()->create());
        $this->mock(BudgetReportPdfService::class)
            ->shouldNotReceive('generate');

        $this->post(route('projects.budget.passolo.store', $project), [
            'guest_name' => 'Nama pemberi',
            'gift_type' => 'cash',
            'amount' => 100000,
            'received_on' => now()->toDateString(),
        ])->assertForbidden();

        $this->get(route('projects.budget.report', $project))
            ->assertForbidden();

        $this->assertDatabaseCount('project_guest_gifts', 0);
        $this->assertDatabaseCount('project_cash_entries', 0);
    }

    public function test_project_owner_can_download_the_budget_report(): void
    {
        $owner = User::factory()->create();
        $project = $this->createProjectFor($owner);
        $filePath = tempnam(storage_path('framework/testing'), 'budget-report-');
        $this->assertNotFalse($filePath);
        file_put_contents($filePath, 'PDF fixture');
        $this->actingAs($owner);
        $this->mock(BudgetReportPdfService::class)
            ->shouldReceive('generate')
            ->once()
            ->withArgs(fn (Project $requestedProject) => $requestedProject->is($project))
            ->andReturn($filePath);

        try {
            $this->get(route('projects.budget.report', $project))
                ->assertOk()
                ->assertDownload('ringkasan-anggaran-'.$project->slug.'.pdf');
        } finally {
            if (file_exists($filePath)) {
                unlink($filePath);
            }
        }
    }

    public function test_budget_report_view_renders_real_project_and_budget_data(): void
    {
        $project = $this->createProjectFor(User::factory()->create());
        $budgetItems = $project->budgetItems()->create([
            'category' => 'gedung_dekorasi',
            'item_name' => 'Sewa gedung',
            'estimated_amount' => 1000000,
            'actual_amount' => 250000,
        ]);

        $html = view('prints.budget-summary', [
            'project' => $project,
            'budgetItems' => collect([$budgetItems]),
            'summary' => [
                'income' => 1500000,
                'expenses' => 250000,
                'balance' => 1250000,
                'planned' => 1000000,
            ],
        ])->render();

        $this->assertStringContainsString('Ringkasan Anggaran &amp; Kas', $html);
        $this->assertStringContainsString('Sewa gedung', $html);
        $this->assertStringContainsString('Rp 1.000.000', $html);
        $this->assertStringContainsString('Rp 250.000', $html);
    }

    public function test_project_owner_can_record_expenses_and_actual_budget_is_updated(): void
    {
        $owner = User::factory()->create();
        $project = $this->createProjectFor($owner);
        $item = $project->budgetItems()->create([
            'category' => 'gedung_dekorasi',
            'item_name' => 'Sewa gedung',
            'estimated_amount' => 45000000,
        ]);
        $this->actingAs($owner);

        $this->post(route('projects.budget.transactions.store', $project), [
            'type' => 'expense',
            'budget_item_id' => $item->id,
            'description' => 'Uang muka gedung',
            'amount' => 22500000,
            'occurred_on' => now()->toDateString(),
        ])->assertRedirect(route('projects.budget.show', $project));

        $this->assertDatabaseHas('project_cash_entries', [
            'project_id' => $project->id,
            'budget_item_id' => $item->id,
            'type' => 'expense',
            'amount' => 22500000,
        ]);
        $this->assertDatabaseHas('project_budget_items', [
            'id' => $item->id,
            'actual_amount' => 22500000,
            'is_paid' => false,
        ]);
    }

    public function test_budget_summary_and_ledger_include_saved_entries(): void
    {
        $owner = User::factory()->create();
        $project = $this->createProjectFor($owner);
        $item = $project->budgetItems()->create([
            'category' => 'gedung_dekorasi',
            'item_name' => 'Sewa gedung',
            'estimated_amount' => 1000000,
        ]);
        $this->actingAs($owner);

        $this->post(route('projects.budget.transactions.store', $project), [
            'type' => 'income',
            'source' => 'tabungan',
            'amount' => 2000000,
            'occurred_on' => now()->toDateString(),
        ])->assertRedirect();

        $this->post(route('projects.budget.transactions.store', $project), [
            'type' => 'expense',
            'budget_item_id' => $item->id,
            'amount' => 300000,
            'occurred_on' => now()->toDateString(),
        ])->assertRedirect();

        $this->get(route('projects.budget.show', $project))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('summary.income', 2000000)
                ->where('summary.expenses', 300000)
                ->where('summary.balance', 1700000)
                ->where('summary.planned', 1000000)
                ->where('cashEntries.data.0.budget_item_name', 'Sewa gedung')
                ->has('cashEntries.data', 2)
            );
    }

    public function test_budget_item_becomes_paid_when_recorded_payments_reach_its_estimate(): void
    {
        $owner = User::factory()->create();
        $project = $this->createProjectFor($owner);
        $item = $project->budgetItems()->create([
            'category' => 'gedung_dekorasi',
            'item_name' => 'Sewa gedung',
            'estimated_amount' => 1000000,
        ]);
        $this->actingAs($owner);

        $this->post(route('projects.budget.transactions.store', $project), [
            'type' => 'expense',
            'budget_item_id' => $item->id,
            'amount' => 1000000,
            'occurred_on' => now()->toDateString(),
        ])->assertRedirect();

        $this->assertDatabaseHas('project_budget_items', [
            'id' => $item->id,
            'actual_amount' => 1000000,
            'is_paid' => true,
        ]);
    }

    public function test_users_cannot_add_budget_or_cash_entries_to_another_users_project(): void
    {
        $project = $this->createProjectFor(User::factory()->create());
        $this->actingAs(User::factory()->create());

        $this->post(route('projects.budget.items.store', $project), [
            'category' => 'gedung_dekorasi',
            'item_name' => 'Pos privat',
            'estimated_amount' => 1000000,
        ])->assertForbidden();

        $this->post(route('projects.budget.transactions.store', $project), [
            'type' => 'income',
            'source' => 'tabungan',
            'amount' => 1000000,
            'occurred_on' => now()->toDateString(),
        ])->assertForbidden();

        $this->assertDatabaseCount('project_budget_items', 0);
        $this->assertDatabaseCount('project_cash_entries', 0);
    }

    public function test_expense_cannot_be_linked_to_a_budget_item_from_another_project(): void
    {
        $owner = User::factory()->create();
        $project = $this->createProjectFor($owner);
        $otherProject = $this->createProjectFor(User::factory()->create());
        $otherItem = $otherProject->budgetItems()->create([
            'category' => 'gedung_dekorasi',
            'item_name' => 'Pos privat',
            'estimated_amount' => 1000000,
        ]);
        $this->actingAs($owner);

        $this->from(route('projects.budget.show', $project))
            ->post(route('projects.budget.transactions.store', $project), [
                'type' => 'expense',
                'budget_item_id' => $otherItem->id,
                'amount' => 100000,
                'occurred_on' => now()->toDateString(),
            ])
            ->assertSessionHasErrors('budget_item_id');

        $this->assertDatabaseCount('project_cash_entries', 0);
    }

    public function test_zero_value_cash_transactions_are_rejected(): void
    {
        $owner = User::factory()->create();
        $project = $this->createProjectFor($owner);
        $this->actingAs($owner);

        $this->from(route('projects.budget.show', $project))
            ->post(route('projects.budget.transactions.store', $project), [
                'type' => 'income',
                'source' => 'tabungan',
                'amount' => 0,
                'occurred_on' => now()->toDateString(),
            ])
            ->assertSessionHasErrors('amount');

        $this->assertDatabaseCount('project_cash_entries', 0);
    }

    private function createProjectFor(User $owner): Project
    {
        $preset = CulturalPreset::query()->create([
            'name' => 'Bugis-Makassar',
            'slug' => 'bugis-'.Str::lower(Str::random(8)),
            'guest_multiplier' => 2.5,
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
            'estimated_portions' => 250,
            'onboarding_step' => 4,
            'onboarding_completed_at' => now(),
        ]);
    }
}
