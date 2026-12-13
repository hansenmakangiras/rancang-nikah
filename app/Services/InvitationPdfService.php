<?php

namespace App\Services;

use App\Models\Project;
use SimpleSoftwareIO\QrCode\Facades\QrCode;
use Spatie\Browsershot\Browsershot;

class InvitationPdfService
{
    /**
     * Menghasilkan file PDF Undangan Cetak 2-Up A4 (300 DPI)
     * lengkap dengan garis bantu potong dan QR Code SVG.
     */
    public function generate2UpA4(Project $project): string
    {
        $mapsUrl = $project->maps_url ?: 'https://maps.google.com';
        $rsvpUrl = url('/' . $project->slug);

        $mapsQrSvg = (string) QrCode::format('svg')
            ->size(95)
            ->margin(0)
            ->generate($mapsUrl);

        $rsvpQrSvg = (string) QrCode::format('svg')
            ->size(95)
            ->margin(0)
            ->generate($rsvpUrl);

        $html = view('prints.invitation-2up-a4', [
            'project' => $project,
            'mapsQrSvg' => $mapsQrSvg,
            'rsvpQrSvg' => $rsvpQrSvg,
        ])->render();

        $directory = storage_path('app/public/invitations');
        if (!is_dir($directory)) {
            mkdir($directory, 0755, true);
        }

        $filePath = $directory . '/undangan-2up-' . $project->slug . '.pdf';

        Browsershot::html($html)
            ->format('A4')
            ->margins(6, 6, 6, 6)
            ->showBackground()
            ->emulateMedia('print')
            ->deviceScaleFactor(2)
            ->save($filePath);

        return $filePath;
    }
}
