<?php

namespace Tests\Feature;

use App\Models\CulturalPreset;
use App\Models\Project;
use App\Models\ProjectMember;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ProjectMemberTest extends TestCase
{
    use RefreshDatabase;

    public function test_owner_can_invite_a_panitia_member_with_an_explicit_role(): void
    {
        $owner = User::factory()->create();
        $project = $this->createProjectFor($owner);

        $this->actingAs($owner)
            ->post(route('projects.members.store', $project), [
                'email' => 'panitia@example.com',
                'role' => 'editor',
            ])
            ->assertRedirect(route('projects.access.show', $project));

        $member = ProjectMember::query()->where('project_id', $project->id)->firstOrFail();
        $this->assertSame('panitia@example.com', $member->invited_email);
        $this->assertSame('editor', $member->role);
        $this->assertNull($member->accepted_at);
        $this->assertSame(64, strlen($member->invite_token));

        $this->actingAs($owner)
            ->get(route('projects.access.show', $project))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('project-access')
                ->where('members.0.role', 'editor')
                ->where('members.0.accepted', false)
            );
    }

    public function test_duplicate_invites_and_invalid_roles_are_rejected(): void
    {
        $owner = User::factory()->create();
        $project = $this->createProjectFor($owner);
        $this->actingAs($owner)->post(route('projects.members.store', $project), [
            'email' => 'panitia@example.com',
            'role' => 'viewer',
        ])->assertRedirect();

        $this->from(route('projects.access.show', $project))
            ->post(route('projects.members.store', $project), [
                'email' => 'panitia@example.com',
                'role' => 'admin',
            ])
            ->assertSessionHasErrors(['email', 'role']);

        $this->assertDatabaseCount('project_members', 1);
    }

    public function test_invited_user_must_match_email_before_accepting_access(): void
    {
        $owner = User::factory()->create();
        $invitee = User::factory()->create(['email' => 'invited@example.com']);
        $otherUser = User::factory()->create(['email' => 'other@example.com']);
        $project = $this->createProjectFor($owner);
        $member = $project->members()->create([
            'invited_by' => $owner->id,
            'invited_email' => $invitee->email,
            'role' => 'viewer',
        ]);

        $this->actingAs($otherUser)
            ->get(route('project-members.accept.show', $member->invite_token))
            ->assertForbidden();

        $this->actingAs($invitee)
            ->get(route('project-members.accept.show', $member->invite_token))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('project-member-invitation')
                ->where('email', $invitee->email)
                ->where('role', 'viewer')
            );

        $this->actingAs($invitee)
            ->post(route('project-members.accept', $member->invite_token))
            ->assertRedirect(route('projects.summary.show', $project));

        $this->assertDatabaseHas('project_members', [
            'id' => $member->id,
            'user_id' => $invitee->id,
            'invite_token' => null,
        ]);
        $this->assertTrue(DB::table('project_members')->where('id', $member->id)->whereNotNull('accepted_at')->exists());

        $this->actingAs($invitee)
            ->get(route('projects.summary.show', $project))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('project-summary')
                ->where('canEdit', false)
                ->where('canManageMembers', false)
            );
    }

    public function test_viewer_cannot_manage_members_or_change_project_budget(): void
    {
        $owner = User::factory()->create();
        $viewer = User::factory()->create();
        $project = $this->createProjectFor($owner);
        $project->members()->create([
            'user_id' => $viewer->id,
            'invited_by' => $owner->id,
            'invited_email' => $viewer->email,
            'role' => 'viewer',
            'accepted_at' => now(),
        ]);

        $this->actingAs($viewer)
            ->get(route('projects.access.show', $project))
            ->assertForbidden();

        $this->post(route('projects.budget.items.store', $project), [
            'category' => 'lainnya',
            'item_name' => 'Sewa alat',
            'estimated_amount' => 100000,
        ])->assertForbidden();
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
