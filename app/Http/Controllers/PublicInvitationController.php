<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Services\InvitationPdfService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PublicInvitationController extends Controller
{
    public function show(Request $request, Project $project): Response
    {
        abort_unless($project->onboarding_completed_at && $project->is_paid, 404);

        $project->load([
            'events' => fn ($query) => $query->orderBy('event_date')->orderBy('start_time'),
            'culturalPreset',
        ]);
        $token = $request->query('token');
        $guest = filled($token) && is_string($token) && strlen($token) === 64
            ? $project->guests()
                ->where('rsvp_token', $token)
                ->first(['id', 'name', 'rsvp_status', 'pax_count', 'rsvp_token'])
            : null;
        $eventLabels = [
            'mappacci' => 'Mappacci',
            'akad' => 'Akad Nikah',
            'resepsi' => 'Resepsi',
        ];

        return Inertia::render('invitation', [
            'invitation' => [
                'groom_name' => $project->groom_full_name,
                'bride_name' => $project->bride_full_name,
                'groom_parents' => $project->groom_parents,
                'bride_parents' => $project->bride_parents,
                'co_hosts' => $project->co_hosts,
                'event_date' => $project->event_date?->format('Y-m-d'),
                'venue_name' => $project->venue_name,
                'venue_address' => $project->venue_address,
                'maps_url' => $this->googleMapsUrl($project->maps_url),
                'concept' => $project->concept_type,
                'cultural_preset' => $project->culturalPreset?->name,
                'theme' => InvitationPdfService::normalizeTheme($project->invitation_theme),
            ],
            'events' => $project->events->map(fn ($event): array => [
                'id' => $event->id,
                'name' => $eventLabels[$event->event_type] ?? str($event->event_type)->replace('_', ' ')->title()->toString(),
                'date' => $event->event_date?->format('Y-m-d'),
                'start_time' => $event->start_time,
                'end_time' => $event->end_time,
            ])->values(),
            'guest' => $guest ? [
                'name' => $guest->name,
                'rsvp_status' => $guest->rsvp_status,
                'pax_count' => $guest->pax_count,
            ] : null,
            'rsvpToken' => $guest?->rsvp_token,
            'invalidRsvpLink' => filled($token) && ! $guest,
            'rsvpUrl' => route('invitation.public.rsvp', ['project' => $project->slug]),
            'daysUntilEvent' => $project->event_date
                ? (int) now()->startOfDay()->diffInDays($project->event_date->startOfDay(), false)
                : null,
            'status' => session('status'),
        ]);
    }

    public function rsvp(Request $request, Project $project): RedirectResponse
    {
        abort_unless($project->onboarding_completed_at && $project->is_paid, 404);

        $validated = $request->validate([
            'rsvp_token' => [
                'required',
                'string',
                'size:64',
                Rule::exists('project_guests', 'rsvp_token')->where('project_id', $project->id),
            ],
            'rsvp_status' => ['required', Rule::in(['attending', 'declined'])],
            'pax_count' => ['exclude_unless:rsvp_status,attending', 'required', 'integer', 'min:1', 'max:5000'],
        ]);

        DB::transaction(function () use ($project, $validated): void {
            $lockedProject = Project::query()
                ->whereKey($project->id)
                ->lockForUpdate()
                ->firstOrFail();
            $guest = $lockedProject->guests()
                ->where('rsvp_token', $validated['rsvp_token'])
                ->lockForUpdate()
                ->firstOrFail();

            $guest->update([
                'rsvp_status' => $validated['rsvp_status'],
                'pax_count' => $validated['rsvp_status'] === 'attending' ? (int) $validated['pax_count'] : 0,
            ]);
        });

        return redirect()->route('invitation.public.show', [
            'project' => $project->slug,
            'token' => $validated['rsvp_token'],
        ])->with('status', 'Konfirmasi kehadiran tersimpan. Terima kasih.');
    }

    private function googleMapsUrl(?string $url): ?string
    {
        if (! $url || ! Str::startsWith($url, 'https://')) {
            return null;
        }

        $host = parse_url($url, PHP_URL_HOST);

        if (! is_string($host)) {
            return null;
        }

        return in_array($host, ['google.com', 'www.google.com', 'maps.google.com', 'maps.app.goo.gl'], true)
            ? $url
            : null;
    }
}
