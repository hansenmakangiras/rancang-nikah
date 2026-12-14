<?php

namespace App\Http\Middleware;

use App\Models\Project;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $request->user(),
            ],
            'activeProject' => function () use ($request): ?array {
                $user = $request->user();
                if (! $user) {
                    return null;
                }

                $project = Project::query()
                    ->where(function ($query) use ($user): void {
                        $query->where('user_id', $user->id)
                            ->orWhereHas('members', fn ($members) => $members
                                ->where('user_id', $user->id)
                                ->whereNotNull('accepted_at'));
                    })
                    ->orderByDesc('updated_at')
                    ->orderByDesc('id')
                    ->first();

                if (! $project) {
                    return null;
                }

                $name = collect([$project->groom_nickname, $project->bride_nickname])
                    ->filter(fn (?string $part) => filled($part))
                    ->implode(' & ');

                return [
                    'id' => $project->id,
                    'name' => $name !== '' ? $name : 'Acara Pernikahan',
                    'concept' => $project->concept_type ?? 'adat',
                    'event_date' => $project->event_date?->format('Y-m-d'),
                    'venue_name' => $project->venue_name,
                    'complete' => (bool) $project->onboarding_completed_at,
                ];
            },
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }
}
