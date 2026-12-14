<?php

namespace App\Filament\Resources\CulturalPresets\Pages;

use App\Filament\Resources\CulturalPresets\CulturalPresetResource;
use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ListRecords;

class ListCulturalPresets extends ListRecords
{
    protected static string $resource = CulturalPresetResource::class;

    protected function getHeaderActions(): array
    {
        return [
            CreateAction::make(),
        ];
    }
}
