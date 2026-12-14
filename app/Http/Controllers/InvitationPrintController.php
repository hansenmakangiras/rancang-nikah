<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\ProjectGuest;
use App\Services\InvitationPdfService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class InvitationPrintController extends Controller
{
    public function download(Project $project, ProjectGuest $guest, Request $request, InvitationPdfService $pdfService): BinaryFileResponse|RedirectResponse
    {
        Gate::authorize('view', $project);

        if (! $project->is_paid) {
            return redirect()->route('projects.checkout.show', $project);
        }

        Gate::authorize('usePaidFeatures', $project);
        $guest = $project->guests()->findOrFail($guest->id);
        if ($project->onboarding_completed_at === null) {
            abort(404);
        }
        $validated = $request->validate([
            'format' => ['required', Rule::in(['A4', 'F4', 'A5', 'A6'])],
        ]);

        $pdfPath = $pdfService->generate($project, $guest, $validated['format']);

        return response()
            ->download($pdfPath, 'undangan-'.$project->slug.'-'.$validated['format'].'.pdf')
            ->deleteFileAfterSend();
    }
}
