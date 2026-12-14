<?php

namespace App\Services;

use Illuminate\Support\Str;
use Spatie\Browsershot\Browsershot;

/**
 * @phpstan-import-type SelfCookCalculation from PortionCalculatorService
 */
class MarketShoppingListPdfService
{
    /**
     * @param  SelfCookCalculation  $calculation
     */
    public function generate(array $calculation): string
    {
        $html = view('prints.market-shopping-list', [
            'calculation' => $calculation,
        ])->render();

        $directory = storage_path('app/private/market-shopping-lists');

        if (! is_dir($directory)) {
            mkdir($directory, 0755, true);
        }

        $filePath = $directory.'/daftar-belanja-pasar-'.Str::slug($calculation['preset_name']).'-'.Str::uuid().'.pdf';

        Browsershot::html($html)
            ->format('A4')
            ->margins(10, 10, 10, 10)
            ->showBackground()
            ->emulateMedia('print')
            ->save($filePath);

        return $filePath;
    }
}
