<?php

namespace Tests\Feature;

use App\Models\CulturalPreset;
use App\Models\Project;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ProjectSummaryTest extends TestCase
{
    use RefreshDatabase;

    public function test_project_owner_sees_summary_metrics_from_their_saved_event_data(): void
    {
        $owner = User::factory()->create();
        $project = $this->createProjectFor($owner);
        $project->budgetItems()->create([
            'category' => 'gedung_dekorasi',
            'item_name' => 'Sewa gedung',
            'estimated_amount' => 5000000,
            'actual_amount' => 1250000,
        ]);
        $project->rundowns()->create([
            'sequence_order' => 1,
            'time_range' => '09.00–10.00',
            'title' => 'Akad Nikah',
        ]);
        $project->guests()->create([
            'name' => 'Tamu terdaftar',
            'rsvp_status' => 'attending',
            'pax_count' => 2,
        ]);
        $project->events()->create([
            'event_type' => 'akad',
            'event_date' => now()->addMonth()->toDateString(),
            'start_time' => '09.00',
            'end_time' => '10.00',
        ]);

        $this->actingAs($owner)
            ->get(route('projects.summary.show', $project))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('project-summary')
                ->where('project.id', $project->id)
                ->where('metrics.planned_budget', 5000000)
                ->where('metrics.realized_budget', 1250000)
                ->where('metrics.rundown_count', 1)
                ->where('metrics.rsvp_responses', 1)
                ->where('metrics.confirmed_pax', 2)
                ->where('events.0.name', 'Akad Nikah')
                ->has('checklist', 4)
            );
    }

    public function test_users_cannot_view_another_users_project_summary(): void
    {
        $project = $this->createProjectFor(User::factory()->create());

        $this->actingAs(User::factory()->create())
            ->get(route('projects.summary.show', $project))
            ->assertForbidden();
    }

    public function test_incomplete_project_returns_to_its_onboarding_wizard(): void
    {
        $project = $this->createProjectFor(User::factory()->create());
        $project->forceFill(['onboarding_completed_at' => null])->save();

        $this->actingAs($project->user)
            ->get(route('projects.summary.show', $project))
            ->assertRedirect(route('onboarding.edit', $project));
    }

    private function createProjectFor(User $owner): Project
    {
        $preset = CulturalPreset::query()->create([
            'name' => 'Preset Uji',
            'slug' => 'preset-'.Str::lower(Str::random(8)),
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
            'event_date' => now()->addMonth()->toDateString(),
            'onboarding_step' => 4,
            'onboarding_completed_at' => now(),
        ]);
    }
}
