<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\ProjectMember;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class ProjectMemberController extends Controller
{
    public function show(Project $project): Response|RedirectResponse
    {
        Gate::authorize('manageMembers', $project);

        if (! $project->onboarding_completed_at) {
            return redirect()->route('onboarding.edit', $project);
        }

        $members = $project->members()
            ->with('user:id,name,email')
            ->orderBy('invited_email')
            ->get();

        return Inertia::render('project-access', [
            'project' => [
                'id' => $project->id,
                'name' => collect([$project->groom_nickname, $project->bride_nickname])
                    ->filter(fn (?string $name) => filled($name))
                    ->implode(' & '),
            ],
            'members' => $members->map(fn (ProjectMember $member): array => [
                'id' => $member->id,
                'email' => $member->invited_email,
                'name' => $member->user?->name,
                'role' => $member->role,
                'accepted' => $member->accepted_at !== null && $member->user !== null,
                'invite_url' => $member->invite_token
                    ? route('project-members.accept.show', $member->invite_token)
                    : null,
                'update_url' => route('projects.members.update', [$project, $member]),
                'delete_url' => route('projects.members.destroy', [$project, $member]),
            ])->values(),
            'urls' => [
                'summary' => route('projects.summary.show', $project),
                'store' => route('projects.members.store', $project),
            ],
            'status' => session('status'),
        ]);
    }

    public function store(Request $request, Project $project): RedirectResponse
    {
        Gate::authorize('manageMembers', $project);
        if ($project->onboarding_completed_at === null) {
            abort(404);
        }

        $validated = $request->validate([
            'email' => [
                'required',
                'email',
                'max:255',
                Rule::unique('project_members', 'invited_email')->where('project_id', $project->id),
            ],
            'role' => ['required', Rule::in(['editor', 'viewer'])],
        ]);
        $email = Str::lower(trim($validated['email']));

        if ($email === Str::lower($request->user()->email)) {
            throw ValidationException::withMessages([
                'email' => 'Pemilik acara tidak perlu diundang sebagai anggota panitia.',
            ]);
        }

        DB::transaction(function () use ($project, $request, $email, $validated): void {
            $lockedProject = Project::query()
                ->whereKey($project->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($lockedProject->members()->where('invited_email', $email)->exists()) {
                throw ValidationException::withMessages([
                    'email' => 'Alamat email ini sudah terdaftar pada acara.',
                ]);
            }

            $lockedProject->members()->create([
                'invited_by' => $request->user()->id,
                'invited_email' => $email,
                'role' => $validated['role'],
            ]);
        });

        return redirect()->route('projects.access.show', $project)
            ->with('status', 'Undangan panitia dibuat. Bagikan tautannya kepada anggota melalui WhatsApp.');
    }

    public function updateRole(Request $request, Project $project, ProjectMember $member): RedirectResponse
    {
        Gate::authorize('manageMembers', $project);
        $validated = $request->validate([
            'role' => ['required', Rule::in(['editor', 'viewer'])],
        ]);

        DB::transaction(function () use ($project, $member, $validated): void {
            $lockedProject = Project::query()
                ->whereKey($project->id)
                ->lockForUpdate()
                ->firstOrFail();
            $lockedMember = $lockedProject->members()->lockForUpdate()->findOrFail($member->id);
            $lockedMember->update(['role' => $validated['role']]);
        });

        return redirect()->route('projects.access.show', $project)
            ->with('status', 'Hak akses anggota diperbarui.');
    }

    public function destroy(Project $project, ProjectMember $member): RedirectResponse
    {
        Gate::authorize('manageMembers', $project);

        DB::transaction(function () use ($project, $member): void {
            $lockedProject = Project::query()
                ->whereKey($project->id)
                ->lockForUpdate()
                ->firstOrFail();
            $lockedProject->members()->lockForUpdate()->findOrFail($member->id)->delete();
        });

        return redirect()->route('projects.access.show', $project)
            ->with('status', 'Akses panitia dicabut.');
    }

    public function showInvitation(Request $request, string $token): Response|RedirectResponse
    {
        $member = ProjectMember::query()->with('project')->where('invite_token', $token)->firstOrFail();
        $this->ensureInvitedEmail($request, $member);

        if ($member->accepted_at !== null && $member->user_id === $request->user()->id) {
            return redirect()->route('projects.summary.show', $member->project);
        }

        return Inertia::render('project-member-invitation', [
            'projectName' => collect([$member->project->groom_nickname, $member->project->bride_nickname])
                ->filter(fn (?string $name) => filled($name))
                ->implode(' & '),
            'email' => $member->invited_email,
            'role' => $member->role,
            'acceptUrl' => route('project-members.accept', $token),
        ]);
    }

    public function acceptInvitation(Request $request, string $token): RedirectResponse
    {
        $member = ProjectMember::query()->where('invite_token', $token)->firstOrFail();
        $this->ensureInvitedEmail($request, $member);
        $user = $request->user();

        if (! $user instanceof User) {
            abort(403);
        }

        DB::transaction(function () use ($member, $user, $token): void {
            $lockedProject = Project::query()
                ->whereKey($member->project_id)
                ->lockForUpdate()
                ->firstOrFail();
            $lockedMember = $lockedProject->members()->lockForUpdate()->findOrFail($member->id);

            if ($lockedMember->invite_token !== $token) {
                abort(404);
            }

            $lockedMember->forceFill([
                'user_id' => $user->id,
                'accepted_at' => now(),
                'invite_token' => null,
            ])->save();
        });

        return redirect()->route('projects.summary.show', $member->project)
            ->with('status', 'Akses ke acara berhasil diaktifkan.');
    }

    private function ensureInvitedEmail(Request $request, ProjectMember $member): void
    {
        abort_unless(
            Str::lower($request->user()->email) === Str::lower($member->invited_email),
            403,
        );
    }
}
