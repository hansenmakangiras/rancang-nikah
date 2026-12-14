<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\ProjectGuest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ProjectGuestController extends Controller
{
    public function index(Request $request, Project $project): Response|RedirectResponse
    {
        Gate::authorize('view', $project);

        if (! $project->onboarding_completed_at) {
            return redirect()->route('onboarding.edit', $project);
        }

        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
        ]);
        $search = trim($validated['search'] ?? '');
        $canUsePaidFeatures = Gate::allows('usePaidFeatures', $project);

        $guests = $project->guests()
            ->with('gifts')
            ->when($search !== '', fn ($query) => $query->where(function ($query) use ($search): void {
                $query->where('name', 'like', '%'.$search.'%')
                    ->orWhere('phone', 'like', '%'.$search.'%');
            }))
            ->orderBy('name')
            ->get();

        return Inertia::render('project-guests', [
            'project' => [
                'id' => $project->id,
                'name' => collect([$project->groom_nickname, $project->bride_nickname])
                    ->filter(fn (?string $name) => filled($name))
                    ->implode(' & '),
            ],
            'metrics' => [
                'guest_count' => $project->guests()->count(),
                'rsvp_responses' => $project->guests()->whereIn('rsvp_status', ['attending', 'declined'])->count(),
                'confirmed_pax' => (int) $project->guests()->where('rsvp_status', 'attending')->sum('pax_count'),
                'cash_total' => max(
                    (int) $project->guestGifts()->where('gift_type', 'cash')->sum('amount'),
                    (int) $project->guests()->sum('gift_amount'),
                ),
                'cash_count' => $project->guestGifts()->where('gift_type', 'cash')->count(),
                'item_count' => $project->guestGifts()->where('gift_type', 'item')->count(),
            ],
            'guests' => $guests->map(fn (ProjectGuest $guest): array => [
                'id' => $guest->id,
                'name' => $guest->name,
                'phone' => $guest->phone,
                'rsvp_status' => $guest->rsvp_status,
                'pax_count' => $guest->pax_count,
                'cash_total' => max(
                    (int) $guest->gift_amount,
                    (int) $guest->gifts->where('gift_type', 'cash')->sum('amount'),
                ),
                'cash_gift_count' => $guest->gifts->where('gift_type', 'cash')->count(),
                'item_gifts' => $guest->gifts->where('gift_type', 'item')->map(fn ($gift): array => [
                    'description' => $gift->description,
                    'received_on' => $gift->received_on->format('Y-m-d'),
                ])->values(),
                'invite_url' => $canUsePaidFeatures ? route('invitation.public.show', [
                    'project' => $project->slug,
                    'token' => $guest->rsvp_token,
                ]) : null,
                'print_url' => route('projects.guests.invitation-print', [$project, $guest]),
                'delete_url' => route('projects.guests.destroy', [$project, $guest]),
            ])->values(),
            'search' => $search,
            'canEdit' => Gate::allows('update', $project),
            'canUsePaidFeatures' => $canUsePaidFeatures,
            'canManageMembers' => Gate::allows('manageMembers', $project),
            'urls' => [
                'summary' => route('projects.summary.show', $project),
                'invitations' => route('projects.invitations.show', $project),
                'budget' => route('projects.budget.show', $project),
                'index' => route('projects.guests.index', $project),
                'store' => route('projects.guests.store', $project),
                'export' => route('projects.guests.export', $project),
                'checkout' => route('projects.checkout.show', $project),
            ],
            'status' => session('status'),
        ]);
    }

    public function store(Request $request, Project $project): RedirectResponse
    {
        Gate::authorize('update', $project);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'max:30'],
            'pax_count' => ['required', 'integer', 'min:1', 'max:5000'],
        ]);

        $project->guests()->create($validated);

        return redirect()->route('projects.guests.index', $project)
            ->with('status', 'Tamu ditambahkan. Bagikan tautan undangan pribadinya dari daftar.');
    }

    public function destroy(Project $project, ProjectGuest $guest): RedirectResponse
    {
        Gate::authorize('update', $project);
        $project->guests()->findOrFail($guest->id)->delete();

        return redirect()->route('projects.guests.index', $project)
            ->with('status', 'Tamu dihapus dari daftar. Catatan Passolo tetap tersimpan di rekap kas.');
    }

    public function export(Project $project): StreamedResponse
    {
        Gate::authorize('view', $project);

        $guests = $project->guests()->with('gifts')->orderBy('name')->get();

        return response()->streamDownload(function () use ($guests): void {
            $output = fopen('php://output', 'w');

            if (! is_resource($output)) {
                return;
            }

            fwrite($output, "\xEF\xBB\xBF");
            fputcsv($output, ['Nama tamu', 'Telepon', 'Status RSVP', 'Jumlah tamu', 'Passolo tunai', 'Catatan barang']);

            foreach ($guests as $guest) {
                $cashTotal = max(
                    (int) $guest->gift_amount,
                    (int) $guest->gifts->where('gift_type', 'cash')->sum('amount'),
                );
                $itemNotes = $guest->gifts
                    ->where('gift_type', 'item')
                    ->pluck('description')
                    ->filter()
                    ->implode('; ');

                fputcsv($output, [
                    $guest->name,
                    $guest->phone,
                    $guest->rsvp_status,
                    $guest->pax_count,
                    $cashTotal,
                    $itemNotes,
                ]);
            }

            fclose($output);
        }, 'rekap-tamu-passolo-'.$project->slug.'.csv', [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }
}
