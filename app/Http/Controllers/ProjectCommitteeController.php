<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\ProjectChecklistItem;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class ProjectCommitteeController extends Controller
{
    public function show(Project $project): Response|RedirectResponse
    {
        Gate::authorize('view', $project);

        if (! $project->onboarding_completed_at) {
            return redirect()->route('onboarding.edit', $project);
        }

        $project->load([
            'events' => fn ($query) => $query->orderBy('event_date')->orderBy('start_time'),
            'checklistItems',
        ]);
        $guestCount = $project->guests()->count();
        $rsvpResponses = $project->guests()
            ->whereIn('rsvp_status', ['attending', 'declined'])
            ->count();
        $confirmedPax = (int) $project->guests()
            ->where('rsvp_status', 'attending')
            ->sum('pax_count');
        $cashTotal = max(
            (int) $project->guestGifts()->where('gift_type', 'cash')->sum('amount'),
            (int) $project->guests()->sum('gift_amount'),
        );
        $daysUntilEvent = $project->event_date
            ? (int) now()->startOfDay()->diffInDays($project->event_date->startOfDay(), false)
            : null;
        $role = $project->user_id === auth()->id()
            ? 'Pemilik acara'
            : ($project->members()->where('user_id', auth()->id())->value('role') === 'editor'
                ? 'Editor'
                : 'Panitia lihat saja');

        return Inertia::render('project-committee', [
            'project' => [
                'name' => collect([$project->groom_nickname, $project->bride_nickname])
                    ->filter(fn (?string $name) => filled($name))
                    ->implode(' & '),
                'event_date' => $project->event_date?->format('Y-m-d'),
                'estimated_portions' => $project->estimated_portions,
                'role' => $role,
            ],
            'metrics' => [
                'guest_count' => $guestCount,
                'rsvp_responses' => $rsvpResponses,
                'confirmed_pax' => $confirmedPax,
                'cash_total' => $cashTotal,
                'days_until_event' => $daysUntilEvent,
            ],
            'events' => $project->events->map(fn ($event): array => [
                'id' => $event->id,
                'name' => Str::headline(str_replace('_', ' ', $event->event_type)),
                'date' => $event->event_date?->format('Y-m-d'),
                'start_time' => $event->start_time,
                'end_time' => $event->end_time,
            ])->values(),
            'checklist' => $project->checklistItems->map(fn (ProjectChecklistItem $item): array => [
                'id' => $item->id,
                'item_name' => $item->item_name,
                'quantity' => $item->quantity,
                'estimated_cost' => $item->estimated_cost,
                'is_checked' => $item->is_checked,
                'toggle_url' => route('projects.committee.checklist.update', [$project, $item]),
                'delete_url' => route('projects.committee.checklist.destroy', [$project, $item]),
            ])->values(),
            'canEdit' => Gate::allows('update', $project),
            'urls' => [
                'summary' => route('projects.summary.show', $project),
                'budget' => route('projects.budget.show', $project),
                'rundown' => route('projects.rundown.show', $project),
                'guests' => route('projects.guests.index', $project),
                'checklistStore' => route('projects.committee.checklist.store', $project),
                'passolo' => route('projects.budget.passolo.store', $project),
                'dashboard' => route('dashboard'),
            ],
            'today' => now()->toDateString(),
            'status' => session('status'),
        ]);
    }
}
