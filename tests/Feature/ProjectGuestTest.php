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

class ProjectGuestTest extends TestCase
{
    use RefreshDatabase;

    public function test_project_owner_can_add_guests_and_view_their_rsvp_links(): void
    {
        $owner = User::factory()->create();
        $project = $this->createProjectFor($owner);

        $this->actingAs($owner)
            ->post(route('projects.guests.store', $project), [
                'name' => 'Tamu Undangan',
                'phone' => '08123456789',
                'pax_count' => 3,
            ])
            ->assertRedirect(route('projects.guests.index', $project));

        $guest = ProjectGuest::query()->where('project_id', $project->id)->firstOrFail();
        $this->assertSame(64, strlen($guest->rsvp_token));
        $this->assertDatabaseHas('project_guests', [
            'project_id' => $project->id,
            'name' => 'Tamu Undangan',
            'pax_count' => 3,
        ]);

        $this->actingAs($owner)
            ->get(route('projects.guests.index', $project))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('project-guests')
                ->where('metrics.guest_count', 1)
                ->where('guests.0.name', 'Tamu Undangan')
                ->where('guests.0.invite_url', route('invitation.public.show', [
                    'project' => $project->slug,
                    'token' => $guest->rsvp_token,
                ]))
            );
    }

    public function test_guest_creation_rejects_empty_names_and_invalid_party_sizes(): void
    {
        $owner = User::factory()->create();
        $project = $this->createProjectFor($owner);

        $this->actingAs($owner)
            ->from(route('projects.guests.index', $project))
            ->post(route('projects.guests.store', $project), [
                'name' => '',
                'phone' => '08123456789',
                'pax_count' => 0,
            ])
            ->assertSessionHasErrors(['name', 'pax_count']);

        $this->assertDatabaseCount('project_guests', 0);
    }

    public function test_other_users_cannot_read_or_manage_a_project_guest_list(): void
    {
        $project = $this->createProjectFor(User::factory()->create());
        $guest = $this->createGuest($project, 'Nama privat');

        $this->actingAs(User::factory()->create())
            ->get(route('projects.guests.index', $project))
            ->assertForbidden();

        $this->post(route('projects.guests.store', $project), [
            'name' => 'Pengguna lain',
            'pax_count' => 1,
        ])->assertForbidden();

        $this->delete(route('projects.guests.destroy', [$project, $guest]))
            ->assertForbidden();

        $this->assertDatabaseHas('project_guests', ['id' => $guest->id, 'name' => 'Nama privat']);
    }

    public function test_public_invitation_contains_only_the_personalized_guest_data(): void
    {
        $project = $this->createProjectFor(User::factory()->create());
        $guest = $this->createGuest($project, 'Undangan tujuan');
        $this->createGuest($project, 'Tamu lain');

        $this->get(route('invitation.public.show', [
            'project' => $project->slug,
            'token' => $guest->rsvp_token,
        ]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('invitation')
                ->where('guest.name', 'Undangan tujuan')
                ->where('invitation.groom_name', 'Nama Mempelai Pria')
                ->where('rsvpToken', $guest->rsvp_token)
                ->where('invalidRsvpLink', false)
            );

        $this->get(route('invitation.public.show', [
            'project' => $project->slug,
            'token' => Str::random(64),
        ]))
            ->assertInertia(fn (Assert $page) => $page
                ->where('guest', null)
                ->where('invalidRsvpLink', true)
            );
    }

    public function test_guest_can_update_rsvp_and_confirmed_party_size(): void
    {
        $project = $this->createProjectFor(User::factory()->create());
        $guest = $this->createGuest($project, 'Tamu RSVP');

        $this->post(route('invitation.public.rsvp', ['project' => $project->slug]), [
            'rsvp_token' => $guest->rsvp_token,
            'rsvp_status' => 'attending',
            'pax_count' => 4,
        ])->assertRedirect(route('invitation.public.show', [
            'project' => $project->slug,
            'token' => $guest->rsvp_token,
        ]));

        $this->assertDatabaseHas('project_guests', [
            'id' => $guest->id,
            'rsvp_status' => 'attending',
            'pax_count' => 4,
        ]);

        $this->post(route('invitation.public.rsvp', ['project' => $project->slug]), [
            'rsvp_token' => $guest->rsvp_token,
            'rsvp_status' => 'declined',
        ])->assertRedirect();

        $this->assertDatabaseHas('project_guests', [
            'id' => $guest->id,
            'rsvp_status' => 'declined',
            'pax_count' => 0,
        ]);
    }

    public function test_rsvp_rejects_invalid_tokens_and_attendance_without_a_party_size(): void
    {
        $project = $this->createProjectFor(User::factory()->create());
        $guest = $this->createGuest($project, 'Tamu RSVP');

        $this->postJson(route('invitation.public.rsvp', ['project' => $project->slug]), [
            'rsvp_token' => Str::random(64),
            'rsvp_status' => 'attending',
            'pax_count' => 1,
        ])->assertUnprocessable()
            ->assertJsonValidationErrors('rsvp_token');

        $this->postJson(route('invitation.public.rsvp', ['project' => $project->slug]), [
            'rsvp_token' => $guest->rsvp_token,
            'rsvp_status' => 'attending',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors('pax_count');

        $this->assertDatabaseHas('project_guests', [
            'id' => $guest->id,
            'rsvp_status' => 'pending',
        ]);
    }

    public function test_free_project_hides_public_rsvp_and_redirects_print_to_checkout(): void
    {
        $owner = User::factory()->create();
        $project = $this->createProjectFor($owner);
        $project->forceFill(['is_paid' => false])->save();
        $guest = $this->createGuest($project, 'Tamu Paket Gratis');

        $this->actingAs($owner)
            ->get(route('projects.guests.index', $project))
            ->assertInertia(fn (Assert $page) => $page
                ->where('canUsePaidFeatures', false)
                ->where('guests.0.invite_url', null)
            );

        $this->get(route('invitation.public.show', [
            'project' => $project->slug,
            'token' => $guest->rsvp_token,
        ]))->assertNotFound();

        $this->actingAs($owner)
            ->get(route('projects.guests.invitation-print', [$project, $guest]).'?format=A5')
            ->assertRedirect(route('projects.checkout.show', $project));
    }

    public function test_project_owner_can_export_their_guest_and_passolo_records(): void
    {
        $owner = User::factory()->create();
        $project = $this->createProjectFor($owner);
        $guest = $this->createGuest($project, 'Nama Rekap');
        $project->guestGifts()->create([
            'project_guest_id' => $guest->id,
            'guest_name' => $guest->name,
            'gift_type' => 'cash',
            'amount' => 250000,
            'received_on' => now()->toDateString(),
        ]);

        $response = $this->actingAs($owner)->get(route('projects.guests.export', $project));

        $response->assertOk()
            ->assertHeader('content-type', 'text/csv; charset=UTF-8')
            ->assertDownload('rekap-tamu-passolo-'.$project->slug.'.csv');
    }

    public function test_project_owner_can_download_an_invitation_in_the_selected_print_format(): void
    {
        $owner = User::factory()->create();
        $project = $this->createProjectFor($owner);
        $guest = $this->createGuest($project, 'Tamu Cetak');
        $filePath = tempnam(storage_path('framework/testing'), 'invitation-');
        $this->assertNotFalse($filePath);
        file_put_contents($filePath, 'PDF fixture');

        $this->mock(InvitationPdfService::class)
            ->shouldReceive('generate')
            ->once()
            ->withArgs(fn (Project $generatedProject, ProjectGuest $generatedGuest, string $format): bool => $generatedProject->is($project)
                && $generatedGuest->is($guest)
                && $format === 'A6'
            )
            ->andReturn($filePath);

        try {
            $this->actingAs($owner)
                ->get(route('projects.guests.invitation-print', [$project, $guest]).'?format=A6')
                ->assertOk()
                ->assertDownload('undangan-'.$project->slug.'-A6.pdf');
        } finally {
            if (file_exists($filePath)) {
                unlink($filePath);
            }
        }
    }

    public function test_invitation_print_view_contains_the_selected_guest_and_qr_placeholders(): void
    {
        $project = $this->createProjectFor(User::factory()->create());
        $guest = $this->createGuest($project, 'Tamu Cetak');
        $project->load('events');

        $html = view('prints.invitation-print', [
            'project' => $project,
            'guest' => $guest,
            'mapsQrSvg' => '<svg>maps-code</svg>',
            'rsvpQrSvg' => '<svg>rsvp-code</svg>',
            'format' => 'A4',
            'paper' => ['width' => 210, 'height' => 297, 'copies' => 2],
        ])->render();

        $this->assertStringContainsString('Tamu Cetak', $html);
        $this->assertStringContainsString('maps-code', $html);
        $this->assertStringContainsString('rsvp-code', $html);
        $this->assertStringContainsString('Undangan digital dan RSVP', $html);
    }

    private function createGuest(Project $project, string $name): ProjectGuest
    {
        return $project->guests()->create([
            'name' => $name,
            'phone' => '08123456789',
            'pax_count' => 2,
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
            'is_paid' => true,
        ]);
    }
}
