<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Services\InvitationPdfService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class InvitationGeneratorController extends Controller
{
    public function show(Project $project): Response|RedirectResponse
    {
        Gate::authorize('view', $project);

        if (! $project->onboarding_completed_at) {
            return redirect()->route('onboarding.edit', $project);
        }

        $project->load([
            'events' => fn ($query) => $query->orderBy('event_date')->orderBy('start_time'),
            'culturalPreset',
        ]);

        $canUsePaidFeatures = Gate::allows('usePaidFeatures', $project);

        $eventLabels = [
            'mappettu_ada' => 'Mappettu Ada',
            'mappacci' => 'Mappacci',
            'akad' => 'Akad Nikah',
            'resepsi' => 'Resepsi',
            'mapparola' => 'Mapparola',
        ];

        $guests = $project->guests()
            ->orderBy('name')
            ->get(['id', 'name', 'rsvp_token']);

        return Inertia::render('project-invitations', [
            'project' => [
                'id' => $project->id,
                'slug' => $project->slug,
                'name' => collect([$project->groom_nickname, $project->bride_nickname])
                    ->filter(fn (?string $part) => filled($part))
                    ->implode(' & '),
                'groom_full_name' => $project->groom_full_name,
                'groom_nickname' => $project->groom_nickname,
                'groom_parents' => $project->groom_parents,
                'bride_full_name' => $project->bride_full_name,
                'bride_nickname' => $project->bride_nickname,
                'bride_parents' => $project->bride_parents,
                'co_hosts' => $project->co_hosts ?? '',
                'event_date' => $project->event_date?->format('Y-m-d'),
                'venue_name' => $project->venue_name ?? '',
                'venue_address' => $project->venue_address ?? '',
                'maps_url' => $project->maps_url ?? '',
                'concept' => $project->concept_type,
                'cultural_preset' => $project->culturalPreset?->name,
                'invitation_theme' => InvitationPdfService::normalizeTheme($project->invitation_theme),
                'is_paid' => $project->is_paid,
            ],
            'events' => $project->events->map(fn ($event): array => [
                'id' => $event->id,
                'name' => $eventLabels[$event->event_type] ?? Str::headline(str_replace('_', ' ', $event->event_type)),
                'date' => $event->event_date?->format('Y-m-d'),
                'start_time' => $event->start_time,
                'end_time' => $event->end_time,
            ])->values(),
            'guests' => $guests->map(fn ($guest): array => [
                'id' => $guest->id,
                'name' => $guest->name,
                'invite_url' => $canUsePaidFeatures ? route('invitation.public.show', [
                    'project' => $project->slug,
                    'token' => $guest->rsvp_token,
                ]) : null,
            ])->values(),
            'canEdit' => Gate::allows('update', $project),
            'canUsePaidFeatures' => $canUsePaidFeatures,
            'canManageMembers' => Gate::allows('manageMembers', $project),
            'urls' => [
                'summary' => route('projects.summary.show', $project),
                'guests' => route('projects.guests.index', $project),
                'checkout' => route('projects.checkout.show', $project),
                'update' => route('projects.invitations.update', $project),
                'pdf' => route('projects.invitations.pdf', $project),
                'publicInvitation' => $canUsePaidFeatures
                    ? route('invitation.public.show', ['project' => $project->slug])
                    : null,
            ],
            'status' => session('status'),
        ]);
    }

    public function update(Request $request, Project $project): RedirectResponse
    {
        Gate::authorize('update', $project);

        $validated = $request->validate([
            'invitation_theme' => [
                'required',
                'string',
                Rule::in([...InvitationPdfService::validThemes(), 'bugis-maroon-gold']),
            ],
            'co_hosts' => ['nullable', 'string', 'max:5000'],
            'maps_url' => ['nullable', 'url', 'max:2048'],
        ]);

        $project->update([
            'invitation_theme' => InvitationPdfService::normalizeTheme($validated['invitation_theme']),
            'co_hosts' => filled($validated['co_hosts'] ?? null) ? trim((string) $validated['co_hosts']) : null,
            'maps_url' => filled($validated['maps_url'] ?? null) ? trim((string) $validated['maps_url']) : null,
        ]);

        return redirect()->route('projects.invitations.show', $project)
            ->with('status', 'Pengaturan tema dan konten undangan berhasil disimpan.');
    }

    public function downloadPdf(
        Request $request,
        Project $project,
        InvitationPdfService $pdfService,
    ): BinaryFileResponse|RedirectResponse {
        Gate::authorize('view', $project);

        if (! $project->is_paid) {
            return redirect()->route('projects.checkout.show', $project);
        }

        Gate::authorize('usePaidFeatures', $project);

        if ($project->onboarding_completed_at === null) {
            abort(404);
        }

        $validated = $request->validate([
            'format' => ['required', Rule::in(['A4', 'F4', 'A5', 'A6'])],
            'theme' => ['nullable', 'string', Rule::in([...InvitationPdfService::validThemes(), 'bugis-maroon-gold'])],
            'guest_id' => ['nullable', 'integer'],
            'orientation' => ['nullable', Rule::in(['landscape', 'portrait'])],
        ]);

        $guest = isset($validated['guest_id'])
            ? $project->guests()->findOrFail((int) $validated['guest_id'])
            : null;

        $orientation = $validated['orientation'] ?? ($validated['format'] === 'A4' ? 'landscape' : 'portrait');
        $theme = InvitationPdfService::normalizeTheme($validated['theme'] ?? $project->invitation_theme);

        $pdfPath = $pdfService->generateForProject(
            $project,
            $guest,
            $validated['format'],
            $theme,
            $orientation,
        );

        return response()
            ->download($pdfPath, 'undangan-'.$project->slug.'-'.$validated['format'].'.pdf')
            ->deleteFileAfterSend();
    }
}
