<?php

namespace App\Services;

use App\Models\Project;
use Illuminate\Support\Str;
use Spatie\Browsershot\Browsershot;

class ProjectRundownPdfService
{
    public function generate(Project $project): string
    {
        $project->load(['rundowns' => fn ($query) => $query->orderBy('sequence_order')]);

        $html = view('prints.project-rundown', [
            'project' => $project,
            'rundowns' => $project->rundowns,
        ])->render();

        $directory = storage_path('app/private/project-rundowns');

        if (! is_dir($directory)) {
            mkdir($directory, 0755, true);
        }

        $filePath = $directory.'/rundown-'.$project->slug.'-'.Str::uuid().'.pdf';

        Browsershot::html($html)
            ->format('A4')
            ->margins(10, 10, 10, 10)
            ->showBackground()
            ->emulateMedia('print')
            ->save($filePath);

        return $filePath;
    }
}
