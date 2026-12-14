<?php

namespace Tests\Feature;

use App\Models\CulturalPreset;
use App\Models\Project;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ProjectChecklistTest extends TestCase
{
    use RefreshDatabase;

    public function test_project_owner_can_add_and_check_a_mobile_shopping_list_item(): void
    {
        $owner = User::factory()->create();
        $project = $this->createProjectFor($owner);

        $this->actingAs($owner)
            ->post(route('projects.committee.checklist.store', $project), [
                'item_name' => 'Air mineral',
                'quantity' => '6 dus',
                'estimated_cost' => 180000,
            ])
            ->assertRedirect(route('projects.committee.show', $project));

        $item = $project->checklistItems()->firstOrFail();
        $this->assertDatabaseHas('project_checklist_items', [
            'project_id' => $project->id,
            'item_name' => 'Air mineral',
            'estimated_cost' => 180000,
            'is_checked' => false,
        ]);

        $this->actingAs($owner)
            ->patch(route('projects.committee.checklist.update', [$project, $item]), [
                'is_checked' => true,
            ])
            ->assertRedirect(route('projects.committee.show', $project));

        $this->assertDatabaseHas('project_checklist_items', [
            'id' => $item->id,
            'is_checked' => true,
        ]);

        $this->actingAs($owner)
            ->get(route('projects.committee.show', $project))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('project-committee')
                ->where('canEdit', true)
                ->where('checklist.0.item_name', 'Air mineral')
                ->where('checklist.0.is_checked', true)
            );
    }

    public function test_checklist_rejects_empty_items_and_negative_estimates(): void
    {
        $owner = User::factory()->create();
        $project = $this->createProjectFor($owner);

        $this->actingAs($owner)
            ->from(route('projects.committee.show', $project))
            ->post(route('projects.committee.checklist.store', $project), [
                'item_name' => '',
                'quantity' => '1 pack',
                'estimated_cost' => -1,
            ])
            ->assertSessionHasErrors(['item_name', 'estimated_cost']);

        $this->assertDatabaseCount('project_checklist_items', 0);
    }

    public function test_viewer_can_open_the_mobile_dashboard_but_cannot_change_checklist(): void
    {
        $owner = User::factory()->create();
        $viewer = User::factory()->create();
        $project = $this->createProjectFor($owner);
        $project->members()->create([
            'project_id' => $project->id,
            'user_id' => $viewer->id,
            'invited_by' => $owner->id,
            'invited_email' => $viewer->email,
            'role' => 'viewer',
            'accepted_at' => now(),
        ]);
        $item = $project->checklistItems()->create(['item_name' => 'Kantong sampah']);

        $this->actingAs($viewer)
            ->get(route('projects.committee.show', $project))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('project-committee')
                ->where('project.role', 'Panitia lihat saja')
                ->where('canEdit', false)
            );

        $this->patch(route('projects.committee.checklist.update', [$project, $item]), [
            'is_checked' => true,
        ])->assertForbidden();

        $this->assertDatabaseHas('project_checklist_items', [
            'id' => $item->id,
            'is_checked' => false,
        ]);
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
