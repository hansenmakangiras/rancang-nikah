<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Services\MarketShoppingListPdfService;
use App\Services\PortionCalculatorService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class ProjectShoppingListController extends Controller
{
    public function download(
        Project $project,
        PortionCalculatorService $calculator,
        MarketShoppingListPdfService $pdfService,
    ): BinaryFileResponse|RedirectResponse {
        Gate::authorize('view', $project);

        if (! $project->is_paid) {
            return redirect()->route('projects.checkout.show', $project);
        }

        Gate::authorize('usePaidFeatures', $project);

        if (! $project->onboarding_completed_at || $project->catering_mode !== 'self_cook') {
            return redirect()->route('projects.summary.show', $project)
                ->with('status', 'PDF daftar belanja pasar tersedia untuk acara dengan mode masak sendiri.');
        }

        $calculation = $calculator->calculateSelfCookShoppingList(
            $project->cultural_preset_id,
            $project->invitation_count,
        );
        $filePath = $pdfService->generate($calculation);

        return response()
            ->download($filePath, 'daftar-belanja-pasar-'.str($calculation['preset_name'])->slug().'.pdf')
            ->deleteFileAfterSend();
    }
}
