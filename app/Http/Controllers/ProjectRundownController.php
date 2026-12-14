<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\ProjectRundown;
use App\Services\ProjectRundownPdfService;
use App\Services\ProjectRundownService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class ProjectRundownController extends Controller
{
    public function show(Project $project): Response|RedirectResponse
    {
        Gate::authorize('view', $project);

        if (! $project->onboarding_completed_at) {
            return redirect()->route('onboarding.edit', $project);
        }

        $canUsePaidFeatures = Gate::allows('usePaidFeatures', $project);
        $project->load(['rundowns' => fn ($query) => $query->orderBy('sequence_order')]);
        $needsScriptGeneration = $canUsePaidFeatures
            && $project->rundowns->contains(fn (ProjectRundown $item): bool => ! filled($item->mc_script));

        return Inertia::render('project-rundown', [
            'project' => [
                'id' => $project->id,
                'name' => collect([$project->groom_nickname, $project->bride_nickname])
                    ->filter(fn (?string $name) => filled($name))
                    ->implode(' & '),
                'event_date' => $project->event_date?->format('Y-m-d'),
            ],
            'rundowns' => $project->rundowns->map(fn (ProjectRundown $rundown): array => [
                'id' => $rundown->id,
                'sequence_order' => $rundown->sequence_order,
                'time_range' => $rundown->time_range,
                'title' => $rundown->title,
                'description' => $rundown->description,
                'person_in_charge' => $rundown->person_in_charge,
                'mc_script' => $canUsePaidFeatures ? $rundown->mc_script : null,
                'update_url' => route('projects.rundown.items.update', [$project, $rundown]),
                'move_url' => route('projects.rundown.items.move', [$project, $rundown]),
                'delete_url' => route('projects.rundown.items.destroy', [$project, $rundown]),
            ])->values(),
            'urls' => [
                'summary' => route('projects.summary.show', $project),
                'generate' => route('projects.rundown.generate', $project),
                'store' => route('projects.rundown.items.store', $project),
                'pdf' => route('projects.rundown.pdf', $project),
                'budget' => route('projects.budget.show', $project),
                'checkout' => route('projects.checkout.show', $project),
            ],
            'canEdit' => Gate::allows('update', $project),
            'canUsePaidFeatures' => $canUsePaidFeatures,
            'canManageMembers' => Gate::allows('manageMembers', $project),
            'needsScriptGeneration' => $needsScriptGeneration,
            'status' => session('status'),
        ]);
    }

    public function generate(Project $project, ProjectRundownService $service): RedirectResponse
    {
        Gate::authorize('update', $project);
        $service->generate($project);

        return redirect()->route('projects.rundown.show', $project)
            ->with('status', 'Rundown dibuat dari template acara. Silakan tinjau nama, waktu, dan naskahnya.');
    }

    public function store(Request $request, Project $project): RedirectResponse
    {
        Gate::authorize('update', $project);

        $rules = [
            'title' => ['required', 'string', 'max:255'],
            'time_range' => ['required', 'string', 'max:80'],
            'description' => ['nullable', 'string', 'max:2000'],
            'person_in_charge' => ['nullable', 'string', 'max:120'],
        ];

        if ($project->is_paid) {
            $rules['mc_script'] = ['nullable', 'string', 'max:10000'];
        }

        $validated = $request->validate($rules);

        DB::transaction(function () use ($project, $validated): void {
            $lockedProject = Project::query()
                ->whereKey($project->id)
                ->lockForUpdate()
                ->firstOrFail();
            $sequence = (int) $lockedProject->rundowns()->max('sequence_order') + 1;

            $lockedProject->rundowns()->create([
                ...$validated,
                'sequence_order' => $sequence,
            ]);
        });

        return redirect()->route('projects.rundown.show', $project)
            ->with('status', 'Sesi rundown ditambahkan.');
    }

    public function update(Request $request, Project $project, ProjectRundown $rundown): RedirectResponse
    {
        Gate::authorize('update', $project);
        $rundown = $project->rundowns()->findOrFail($rundown->id);

        $rules = [
            'title' => ['required', 'string', 'max:255'],
            'time_range' => ['required', 'string', 'max:80'],
            'description' => ['nullable', 'string', 'max:2000'],
            'person_in_charge' => ['nullable', 'string', 'max:120'],
        ];

        if ($project->is_paid) {
            $rules['mc_script'] = ['nullable', 'string', 'max:10000'];
        }

        $validated = $request->validate($rules);

        $rundown->update($validated);

        return redirect()->route('projects.rundown.show', $project)
            ->with('status', 'Perubahan rundown disimpan.');
    }

    public function move(Request $request, Project $project, ProjectRundown $rundown): RedirectResponse
    {
        Gate::authorize('update', $project);
        $validated = $request->validate([
            'direction' => ['required', Rule::in(['up', 'down'])],
        ]);

        DB::transaction(function () use ($project, $rundown, $validated): void {
            $lockedProject = Project::query()
                ->whereKey($project->id)
                ->lockForUpdate()
                ->firstOrFail();
            $items = $lockedProject->rundowns()
                ->orderBy('sequence_order')
                ->orderBy('id')
                ->get();
            $currentIndex = $items->search(fn (ProjectRundown $item): bool => $item->id === $rundown->id);

            if ($currentIndex === false) {
                abort(404);
            }

            $targetIndex = $validated['direction'] === 'up' ? $currentIndex - 1 : $currentIndex + 1;

            if (! $items->has($targetIndex)) {
                return;
            }

            $current = $items->get($currentIndex);
            $target = $items->get($targetIndex);
            $sequence = $current->sequence_order;
            $current->update(['sequence_order' => $target->sequence_order]);
            $target->update(['sequence_order' => $sequence]);
        });

        return redirect()->route('projects.rundown.show', $project)
            ->with('status', 'Urutan sesi diperbarui.');
    }

    public function destroy(Project $project, ProjectRundown $rundown): RedirectResponse
    {
        Gate::authorize('update', $project);

        DB::transaction(function () use ($project, $rundown): void {
            $lockedProject = Project::query()
                ->whereKey($project->id)
                ->lockForUpdate()
                ->firstOrFail();
            $lockedProject->rundowns()->findOrFail($rundown->id)->delete();

            $lockedProject->rundowns()
                ->orderBy('sequence_order')
                ->orderBy('id')
                ->get()
                ->values()
                ->each(fn (ProjectRundown $item, int $index) => $item->update(['sequence_order' => $index + 1]));
        });

        return redirect()->route('projects.rundown.show', $project)
            ->with('status', 'Sesi rundown dihapus.');
    }

    public function downloadPdf(Project $project, ProjectRundownPdfService $pdfService): BinaryFileResponse|RedirectResponse
    {
        Gate::authorize('view', $project);

        if (! $project->is_paid) {
            return redirect()->route('projects.checkout.show', $project);
        }

        Gate::authorize('usePaidFeatures', $project);

        if (! $project->rundowns()->exists()) {
            return redirect()->route('projects.rundown.show', $project)
                ->with('status', 'Tambahkan sesi rundown sebelum mengunduh PDF.');
        }

        $filePath = $pdfService->generate($project);

        return response()
            ->download($filePath, 'rundown-'.str($project->groom_nickname.'-'.$project->bride_nickname)->slug().'.pdf')
            ->deleteFileAfterSend();
    }
}
