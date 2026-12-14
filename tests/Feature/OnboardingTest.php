<?php

namespace Tests\Feature;

use App\Models\CulturalPreset;
use App\Models\Project;
use App\Models\ProjectEvent;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class OnboardingTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_from_the_onboarding_wizard(): void
    {
        $this->get(route('onboarding.create'))
            ->assertRedirect(route('login'));
    }

    public function test_authenticated_users_can_open_a_new_onboarding_wizard(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user);
        $this->createPreset();

        $this->get(route('onboarding.create'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('onboarding')
                ->where('initialStep', 1)
                ->where('project', null)
                ->has('presets', 1)
            );

        $this->assertDatabaseCount('projects', 0);
    }

    public function test_step_one_saves_the_event_concept_separately_from_the_cultural_preset(): void
    {
        $user = User::factory()->create();
        $preset = $this->createPreset();
        $this->actingAs($user);

        $response = $this->postJson(route('onboarding.store'), [
            'step' => 1,
            'is_complete' => true,
            'concept_type' => 'hybrid',
            'cultural_preset_id' => $preset->id,
            'catering_mode' => 'catering',
        ]);

        $response->assertOk()
            ->assertJsonPath('next_step', 2);

        $project = Project::findOrFail($response->json('project_id'));

        $this->assertSame($user->id, $project->user_id);
        $this->assertSame('hybrid', $project->concept_type);
        $this->assertSame($preset->id, $project->cultural_preset_id);
        $this->assertSame('catering', $project->catering_mode);
        $this->assertSame(2.5, $project->guest_multiplier);
    }

    public function test_step_two_saves_groom_and_bride_details_and_hosts(): void
    {
        $user = User::factory()->create();
        $preset = $this->createPreset();
        $this->actingAs($user);
        $project = $this->startProject($preset);

        $this->patchJson(route('onboarding.update', $project), [
            'step' => 2,
            'is_complete' => true,
            'groom_title' => 'Andi',
            'groom_full_name' => 'Andi Fajar Pratama',
            'groom_nickname' => 'Fajar',
            'groom_parents' => 'Andi Basri dan Aminah',
            'bride_title' => 'Petta',
            'bride_full_name' => 'Sitti Aisyah Nurul',
            'bride_nickname' => 'Aisyah',
            'bride_parents' => 'Muhammad Yusuf dan Rahmawati',
            'co_hosts' => "Keluarga mempelai pria\nKeluarga mempelai wanita",
        ])->assertOk()
            ->assertJsonPath('next_step', 3);

        $this->assertDatabaseHas('projects', [
            'id' => $project->id,
            'groom_title' => 'Andi',
            'groom_full_name' => 'Andi Fajar Pratama',
            'bride_title' => 'Petta',
            'bride_full_name' => 'Sitti Aisyah Nurul',
            'co_hosts' => "Keluarga mempelai pria\nKeluarga mempelai wanita",
        ]);
    }

    public function test_step_three_saves_each_event_session_and_shared_venue_details(): void
    {
        $preset = $this->createPreset();
        $this->actingAs(User::factory()->create());
        $project = $this->startProject($preset);
        $this->completeCoupleStep($project);

        $this->patchJson(route('onboarding.update', $project), [
            'step' => 3,
            'is_complete' => true,
            'venue_name' => 'Gedung Keluarga',
            'venue_address' => 'Makassar',
            'maps_url' => 'https://maps.google.com/?q=makassar',
            'events' => [
                ['event_type' => 'mappacci', 'event_date' => '2027-06-19', 'start_time' => '19:30', 'end_time' => '21:00'],
                ['event_type' => 'akad', 'event_date' => '2027-06-20', 'start_time' => '09:00', 'end_time' => '10:00'],
                ['event_type' => 'resepsi', 'event_date' => '2027-06-20', 'start_time' => '11:00', 'end_time' => '15:00'],
            ],
        ])->assertOk()
            ->assertJsonPath('next_step', 4);

        $mappacci = ProjectEvent::query()
            ->where('project_id', $project->id)
            ->where('event_type', 'mappacci')
            ->firstOrFail();
        $this->assertSame('2027-06-19', $mappacci->event_date->format('Y-m-d'));
        $this->assertSame('19:30', $mappacci->start_time);
        $this->assertDatabaseHas('projects', [
            'id' => $project->id,
            'venue_name' => 'Gedung Keluarga',
            'maps_url' => 'https://maps.google.com/?q=makassar',
        ]);
        $this->assertSame('2027-06-20', $project->fresh()->event_date->format('Y-m-d'));
    }

    public function test_step_four_calculates_portions_and_marks_onboarding_complete(): void
    {
        $preset = $this->createPreset();
        $this->actingAs(User::factory()->create());
        $project = $this->startProject($preset);
        $this->completeCoupleStep($project);
        $this->completeScheduleStep($project);

        $this->patchJson(route('onboarding.update', $project), [
            'step' => 4,
            'is_complete' => true,
            'invitation_count' => 120,
            'guest_multiplier' => 2.5,
        ])->assertOk()
            ->assertJsonPath('next_step', 4)
            ->assertJsonPath('estimated_portions', 300)
            ->assertJsonPath('completed', true);

        $project->refresh();
        $this->assertSame(300, $project->estimated_portions);
        $this->assertNotNull($project->onboarding_completed_at);
    }

    public function test_users_cannot_update_another_users_project(): void
    {
        $preset = $this->createPreset();
        $this->actingAs(User::factory()->create());
        $project = $this->startProject($preset);
        $this->actingAs(User::factory()->create());

        $this->patchJson(route('onboarding.update', $project), [
            'step' => 2,
            'is_complete' => true,
            'groom_full_name' => 'Nama tidak boleh tersimpan',
            'groom_nickname' => 'Groom',
            'groom_parents' => 'Orang tua',
            'bride_full_name' => 'Nama mempelai',
            'bride_nickname' => 'Bride',
            'bride_parents' => 'Orang tua',
        ])->assertForbidden();

        $this->assertDatabaseMissing('projects', [
            'id' => $project->id,
            'groom_full_name' => 'Nama tidak boleh tersimpan',
        ]);
    }

    public function test_users_cannot_skip_unfinished_onboarding_steps(): void
    {
        $preset = $this->createPreset();
        $this->actingAs(User::factory()->create());
        $project = $this->startProject($preset);

        $this->patchJson(route('onboarding.update', $project), [
            'step' => 4,
            'is_complete' => true,
            'invitation_count' => 120,
            'guest_multiplier' => 2.5,
        ])->assertUnprocessable();

        $this->assertDatabaseHas('projects', [
            'id' => $project->id,
            'onboarding_step' => 1,
        ]);
    }

    public function test_repeated_step_one_submissions_reuse_the_unfinished_project(): void
    {
        $preset = $this->createPreset();
        $this->actingAs(User::factory()->create());
        $data = [
            'step' => 1,
            'is_complete' => true,
            'concept_type' => 'adat',
            'cultural_preset_id' => $preset->id,
            'catering_mode' => 'self_cook',
        ];

        $firstResponse = $this->postJson(route('onboarding.store'), $data)->assertOk();
        $secondResponse = $this->postJson(route('onboarding.store'), $data)->assertOk();

        $this->assertSame($firstResponse->json('project_id'), $secondResponse->json('project_id'));
        $this->assertDatabaseCount('projects', 1);
    }

    private function createPreset(): CulturalPreset
    {
        return CulturalPreset::create([
            'name' => 'Adat Bugis-Makassar',
            'slug' => 'bugis-makassar',
            'guest_multiplier' => 2.5,
            'is_active' => true,
        ]);
    }

    private function startProject(CulturalPreset $preset): Project
    {
        $response = $this->postJson(route('onboarding.store'), [
            'step' => 1,
            'is_complete' => true,
            'concept_type' => 'adat',
            'cultural_preset_id' => $preset->id,
            'catering_mode' => 'self_cook',
        ]);

        $response->assertOk();

        return Project::findOrFail($response->json('project_id'));
    }

    private function completeCoupleStep(Project $project): void
    {
        $this->patchJson(route('onboarding.update', $project), [
            'step' => 2,
            'is_complete' => true,
            'groom_full_name' => 'Andi Fajar',
            'groom_nickname' => 'Fajar',
            'groom_parents' => 'Andi Basri dan Aminah',
            'bride_full_name' => 'Sitti Aisyah',
            'bride_nickname' => 'Aisyah',
            'bride_parents' => 'Muhammad Yusuf dan Rahmawati',
        ])->assertOk();
    }

    private function completeScheduleStep(Project $project): void
    {
        $this->patchJson(route('onboarding.update', $project), [
            'step' => 3,
            'is_complete' => true,
            'venue_name' => 'Gedung Keluarga',
            'venue_address' => 'Makassar',
            'events' => [
                ['event_type' => 'akad', 'event_date' => '2027-06-20', 'start_time' => '09:00'],
                ['event_type' => 'resepsi', 'event_date' => '2027-06-20', 'start_time' => '11:00'],
            ],
        ])->assertOk();
    }
}
