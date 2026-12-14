<?php

namespace Tests\Feature;

use App\Models\CulturalPreset;
use App\Models\Project;
use App\Models\RitualTemplate;
use App\Models\User;
use App\Services\ProjectRundownPdfService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;

class ProjectRundownTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_from_a_project_rundown(): void
    {
        $project = $this->createProjectFor(User::factory()->create());

        $this->get(route('projects.rundown.show', $project))
            ->assertRedirect(route('login'));
    }

    public function test_project_owner_can_generate_a_rundown_from_templates_without_duplicates(): void
    {
        $owner = User::factory()->create();
        $project = $this->createProjectFor($owner);
        RitualTemplate::query()->create([
            'cultural_preset_id' => $project->cultural_preset_id,
            'event_mode' => 'combined_one_day',
            'sequence_order' => 1,
            'title' => 'Akad Nikah',
            'default_time_range' => '09.00–10.00 WITA',
            'description' => 'Prosesi akad.',
            'mc_script_template' => 'Mempelai {{groom_name}} dan {{bride_name}} memasuki ruang acara.',
        ]);
        $this->actingAs($owner);

        $this->post(route('projects.rundown.generate', $project))
            ->assertRedirect(route('projects.rundown.show', $project));

        $this->assertDatabaseHas('project_rundowns', [
            'project_id' => $project->id,
            'sequence_order' => 1,
            'title' => 'Akad Nikah',
            'mc_script' => 'Mempelai Nama Mempelai Pria dan Nama Mempelai Wanita memasuki ruang acara.',
        ]);

        $this->post(route('projects.rundown.generate', $project))
            ->assertRedirect(route('projects.rundown.show', $project));

        $this->assertDatabaseCount('project_rundowns', 1);
    }

    public function test_project_owner_can_edit_and_reorder_rundown_items(): void
    {
        $owner = User::factory()->create();
        $project = $this->createProjectFor($owner);
        $first = $project->rundowns()->create([
            'sequence_order' => 1,
            'time_range' => '09.00–10.00',
            'title' => 'Akad Nikah',
            'mc_script' => 'Naskah awal.',
        ]);
        $second = $project->rundowns()->create([
            'sequence_order' => 2,
            'time_range' => '11.00–12.00',
            'title' => 'Resepsi',
            'mc_script' => 'Naskah resepsi.',
        ]);
        $this->actingAs($owner);

        $this->patch(route('projects.rundown.items.update', [$project, $first]), [
            'title' => 'Akad dan pencatatan',
            'time_range' => '09.30–10.30',
            'description' => 'Perubahan jadwal.',
            'person_in_charge' => 'Panitia keluarga',
            'mc_script' => 'Naskah yang diperbarui.',
        ])->assertRedirect(route('projects.rundown.show', $project));

        $this->assertDatabaseHas('project_rundowns', [
            'id' => $first->id,
            'title' => 'Akad dan pencatatan',
            'time_range' => '09.30–10.30',
            'person_in_charge' => 'Panitia keluarga',
        ]);

        $this->post(route('projects.rundown.items.move', [$project, $second]), [
            'direction' => 'up',
        ])->assertRedirect(route('projects.rundown.show', $project));

        $this->assertDatabaseHas('project_rundowns', ['id' => $second->id, 'sequence_order' => 1]);
        $this->assertDatabaseHas('project_rundowns', ['id' => $first->id, 'sequence_order' => 2]);
    }

    public function test_invalid_rundown_fields_are_rejected(): void
    {
        $owner = User::factory()->create();
        $project = $this->createProjectFor($owner);
        $rundown = $project->rundowns()->create([
            'sequence_order' => 1,
            'time_range' => '09.00–10.00',
            'title' => 'Akad Nikah',
        ]);

        $this->actingAs($owner)
            ->from(route('projects.rundown.show', $project))
            ->patch(route('projects.rundown.items.update', [$project, $rundown]), [
                'title' => '',
                'time_range' => '',
            ])
            ->assertSessionHasErrors(['title', 'time_range']);

        $this->assertDatabaseHas('project_rundowns', [
            'id' => $rundown->id,
            'title' => 'Akad Nikah',
        ]);
    }

    public function test_users_cannot_generate_or_view_another_users_rundown(): void
    {
        $project = $this->createProjectFor(User::factory()->create());
        $otherUser = User::factory()->create();

        $this->actingAs($otherUser)
            ->get(route('projects.rundown.show', $project))
            ->assertForbidden();

        $this->post(route('projects.rundown.generate', $project))
            ->assertForbidden();

        $this->assertDatabaseCount('project_rundowns', 0);
    }

    public function test_unpaid_projects_do_not_receive_mc_scripts_or_rundown_pdf(): void
    {
        $owner = User::factory()->create();
        $project = $this->createProjectFor($owner);
        $project->forceFill(['is_paid' => false])->save();
        RitualTemplate::query()->create([
            'cultural_preset_id' => $project->cultural_preset_id,
            'event_mode' => 'combined_one_day',
            'sequence_order' => 1,
            'title' => 'Akad Nikah',
            'default_time_range' => '09.00–10.00',
            'mc_script_template' => 'Naskah {{groom_name}} dan {{bride_name}}.',
        ]);
        $this->actingAs($owner);

        $this->post(route('projects.rundown.generate', $project))
            ->assertRedirect(route('projects.rundown.show', $project));

        $this->assertDatabaseHas('project_rundowns', [
            'project_id' => $project->id,
            'title' => 'Akad Nikah',
            'mc_script' => null,
        ]);

        $this->get(route('projects.rundown.pdf', $project))
            ->assertRedirect(route('projects.checkout.show', $project));

        $project->forceFill(['is_paid' => true])->save();
        $this->post(route('projects.rundown.generate', $project))
            ->assertRedirect(route('projects.rundown.show', $project));

        $this->assertDatabaseHas('project_rundowns', [
            'project_id' => $project->id,
            'title' => 'Akad Nikah',
            'mc_script' => 'Naskah Nama Mempelai Pria dan Nama Mempelai Wanita.',
        ]);
    }

    public function test_project_owner_can_download_their_rundown_pdf(): void
    {
        $owner = User::factory()->create();
        $project = $this->createProjectFor($owner);
        $project->rundowns()->create([
            'sequence_order' => 1,
            'time_range' => '09.00–10.00',
            'title' => 'Akad Nikah',
            'mc_script' => 'Naskah MC.',
        ]);
        $filePath = tempnam(storage_path('framework/testing'), 'rundown-');
        $this->assertNotFalse($filePath);
        file_put_contents($filePath, 'PDF fixture');

        $this->mock(ProjectRundownPdfService::class)
            ->shouldReceive('generate')
            ->once()
            ->withArgs(fn (Project $generatedProject): bool => $generatedProject->is($project))
            ->andReturn($filePath);

        try {
            $this->actingAs($owner)
                ->get(route('projects.rundown.pdf', $project))
                ->assertOk()
                ->assertDownload('rundown-pria-wanita.pdf');
        } finally {
            if (file_exists($filePath)) {
                unlink($filePath);
            }
        }
    }

    public function test_rundown_print_view_shows_event_details_and_mc_script(): void
    {
        $project = $this->createProjectFor(User::factory()->create());
        $rundown = $project->rundowns()->create([
            'sequence_order' => 1,
            'time_range' => '09.00–10.00',
            'title' => 'Akad Nikah',
            'person_in_charge' => 'Panitia keluarga',
            'mc_script' => 'Hadirin yang kami hormati.',
        ]);

        $html = view('prints.project-rundown', [
            'project' => $project,
            'rundowns' => collect([$rundown]),
        ])->render();

        $this->assertStringContainsString('Rundown dan Naskah MC', $html);
        $this->assertStringContainsString('Akad Nikah', $html);
        $this->assertStringContainsString('Panitia keluarga', $html);
        $this->assertStringContainsString('Hadirin yang kami hormati.', $html);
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
            'is_paid' => true,
        ]);
    }
}
