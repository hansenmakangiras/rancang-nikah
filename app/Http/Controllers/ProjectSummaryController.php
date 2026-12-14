<?php

namespace App\Http\Controllers;

use App\Models\Project;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class ProjectSummaryController extends Controller
{
    public function show(Project $project): Response|RedirectResponse
    {
        Gate::authorize('view', $project);

        if (! $project->onboarding_completed_at) {
            return redirect()->route('onboarding.edit', $project);
        }

        $project->load([
            'events' => fn ($query) => $query->orderBy('event_date')->orderBy('start_time'),
        ]);

        $budgetItems = $project->budgetItems()
            ->get(['id', 'project_id', 'estimated_amount', 'actual_amount']);
        $rundownCount = $project->rundowns()->count();
        $guestCount = $project->guests()->count();
        $rsvpResponses = $project->guests()
            ->whereIn('rsvp_status', ['attending', 'declined'])
            ->count();
        $confirmedPax = (int) $project->guests()
            ->where('rsvp_status', 'attending')
            ->sum('pax_count');

        $eventLabels = [
            'mappettu_ada' => 'Mappettu Ada',
            'mappacci' => 'Mappacci',
            'akad' => 'Akad Nikah',
            'resepsi' => 'Resepsi',
            'mapparola' => 'Mapparola',
        ];

        $events = $project->events->map(fn ($event): array => [
            'id' => $event->id,
            'name' => $eventLabels[$event->event_type] ?? Str::headline(str_replace('_', ' ', $event->event_type)),
            'date' => $event->event_date?->format('Y-m-d'),
            'start_time' => $event->start_time,
            'end_time' => $event->end_time,
            'venue' => $project->venue_name,
        ])->values();

        $daysUntilEvent = $project->event_date
            ? (int) now()->startOfDay()->diffInDays($project->event_date->startOfDay(), false)
            : null;

        return Inertia::render('project-summary', [
            'project' => [
                'id' => $project->id,
                'name' => collect([$project->groom_nickname, $project->bride_nickname])
                    ->filter(fn (?string $name) => filled($name))
                    ->implode(' & '),
                'concept' => $project->concept_type,
                'catering_mode' => $project->catering_mode,
                'event_date' => $project->event_date?->format('Y-m-d'),
                'venue_name' => $project->venue_name,
                'invitation_count' => $project->invitation_count,
                'estimated_portions' => $project->estimated_portions,
                'guest_multiplier' => (float) $project->guest_multiplier,
                'is_paid' => $project->is_paid,
            ],
            'metrics' => [
                'planned_budget' => (int) $budgetItems->sum('estimated_amount'),
                'realized_budget' => (int) $budgetItems->sum('actual_amount'),
                'estimated_portions' => $project->estimated_portions,
                'invitation_count' => $project->invitation_count,
                'rundown_count' => $rundownCount,
                'guest_count' => $guestCount,
                'rsvp_responses' => $rsvpResponses,
                'confirmed_pax' => $confirmedPax,
                'days_until_event' => $daysUntilEvent,
            ],
            'events' => $events,
            'canEdit' => Gate::allows('update', $project),
            'canManageMembers' => Gate::allows('manageMembers', $project),
            'canUsePaidFeatures' => Gate::allows('usePaidFeatures', $project),
            'checklist' => [
                [
                    'label' => 'Data acara dan mempelai',
                    'complete' => (bool) $project->onboarding_completed_at,
                    'href' => route('onboarding.edit', $project),
                ],
                [
                    'label' => 'Anggaran dan kas',
                    'complete' => $budgetItems->isNotEmpty(),
                    'href' => route('projects.budget.show', $project),
                ],
                [
                    'label' => 'Susunan rundown',
                    'complete' => $rundownCount > 0,
                    'href' => route('projects.rundown.show', $project),
                ],
                [
                    'label' => 'Daftar tamu dan RSVP',
                    'complete' => $guestCount > 0,
                    'href' => route('projects.guests.index', $project),
                ],
            ],
            'urls' => [
                'onboarding' => route('onboarding.edit', $project),
                'budget' => route('projects.budget.show', $project),
                'rundown' => route('projects.rundown.show', $project),
                'invitations' => route('projects.invitations.show', $project),
                'guests' => route('projects.guests.index', $project),
                'access' => route('projects.access.show', $project),
                'committee' => route('projects.committee.show', $project),
                'checkout' => route('projects.checkout.show', $project),
                'marketPdf' => route('projects.market-shopping-list.pdf', $project),
            ],
        ]);
    }
}
