<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Services\InvitationPdfService;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class InvitationPrintController extends Controller
{
    public function download2UpPdf(Project $project, InvitationPdfService $pdfService): BinaryFileResponse
    {
        abort_unless($project->user_id === auth()->id(), 403);

        $pdfPath = $pdfService->generate2UpA4($project);

        return response()->download($pdfPath, "Undangan-Cetak-{$project->slug}.pdf");
    }
}
