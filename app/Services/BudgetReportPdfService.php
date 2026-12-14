<?php

namespace App\Services;

use App\Models\Project;
use Illuminate\Support\Str;
use Spatie\Browsershot\Browsershot;

class BudgetReportPdfService
{
    public function generate(Project $project): string
    {
        $project->load('budgetItems');
        $income = (int) $project->cashEntries()->where('type', 'income')->sum('amount');
        $expenses = (int) $project->cashEntries()->where('type', 'expense')->sum('amount');

        $html = view('prints.budget-summary', [
            'project' => $project,
            'budgetItems' => $project->budgetItems,
            'summary' => [
                'income' => $income,
                'expenses' => $expenses,
                'balance' => $income - $expenses,
                'planned' => (int) $project->budgetItems->sum('estimated_amount'),
            ],
        ])->render();

        $directory = storage_path('app/private/budget-reports');

        if (! is_dir($directory)) {
            mkdir($directory, 0755, true);
        }

        $filePath = $directory.'/ringkasan-anggaran-'.$project->slug.'-'.Str::uuid().'.pdf';

        Browsershot::html($html)
            ->format('A4')
            ->margins(10, 10, 10, 10)
            ->showBackground()
            ->emulateMedia('print')
            ->save($filePath);

        return $filePath;
    }
}
