<?php

namespace App\Http\Controllers;

use App\Models\Project;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response|RedirectResponse
    {
        $user = $request->user();
        $projects = Project::query()
            ->with(['members' => fn ($members) => $members
                ->where('user_id', $user->id)
                ->select(['id', 'project_id', 'user_id', 'role'])])
            ->where(function ($query) use ($user): void {
                $query->where('user_id', $user->id)
                    ->orWhereHas('members', fn ($members) => $members
                        ->where('user_id', $user->id)
                        ->whereNotNull('accepted_at'));
            })
            ->orderByDesc('updated_at')
            ->orderByDesc('id')
            ->get()
            ->map(function ($project) use ($user): array {
                $complete = (bool) $project->onboarding_completed_at;
                $role = $project->user_id === $user->id
                    ? 'Pemilik acara'
                    : ($project->members->first()?->role === 'editor'
                        ? 'Editor'
                        : 'Lihat saja');

                return [
                    'id' => $project->id,
                    'name' => collect([$project->groom_nickname, $project->bride_nickname])
                        ->filter(fn (?string $name) => filled($name))
                        ->implode(' & '),
                    'event_date' => $project->event_date?->format('Y-m-d'),
                    'complete' => $complete,
                    'role' => $role,
                    'href' => $complete
                        ? route('projects.summary.show', $project)
                        : route('onboarding.edit', $project),
                    'action' => $complete ? 'Buka ringkasan acara' : 'Lanjutkan pengaturan acara',
                ];
            })
            ->values();

        if ($projects->isEmpty()) {
            return redirect()->route('onboarding.create');
        }

        return Inertia::render('dashboard', [
            'projects' => $projects,
            'createProjectUrl' => route('onboarding.create'),
        ]);
    }
}
