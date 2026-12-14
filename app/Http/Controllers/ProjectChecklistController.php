<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\ProjectChecklistItem;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class ProjectChecklistController extends Controller
{
    public function store(Request $request, Project $project): RedirectResponse
    {
        Gate::authorize('update', $project);

        $validated = $request->validate([
            'item_name' => ['required', 'string', 'max:255'],
            'quantity' => ['nullable', 'string', 'max:80'],
            'estimated_cost' => ['nullable', 'integer', 'min:0', 'max:999999999999'],
        ]);

        $project->checklistItems()->create($validated + [
            'created_by' => $request->user()->id,
            'is_checked' => false,
        ]);

        return redirect()->route('projects.committee.show', $project)
            ->with('status', 'Item belanja ditambahkan ke checklist panitia.');
    }

    public function update(Request $request, Project $project, ProjectChecklistItem $item): RedirectResponse
    {
        Gate::authorize('update', $project);
        $validated = $request->validate(['is_checked' => ['required', 'boolean']]);

        DB::transaction(function () use ($project, $item, $validated): void {
            $lockedProject = Project::query()
                ->whereKey($project->id)
                ->lockForUpdate()
                ->firstOrFail();
            $lockedItem = $lockedProject->checklistItems()->lockForUpdate()->findOrFail($item->id);
            $lockedItem->update(['is_checked' => $validated['is_checked']]);
        });

        return redirect()->route('projects.committee.show', $project)
            ->with('status', 'Checklist belanja diperbarui.');
    }

    public function destroy(Project $project, ProjectChecklistItem $item): RedirectResponse
    {
        Gate::authorize('update', $project);

        DB::transaction(function () use ($project, $item): void {
            $lockedProject = Project::query()
                ->whereKey($project->id)
                ->lockForUpdate()
                ->firstOrFail();
            $lockedProject->checklistItems()->lockForUpdate()->findOrFail($item->id)->delete();
        });

        return redirect()->route('projects.committee.show', $project)
            ->with('status', 'Item belanja dihapus.');
    }
}
