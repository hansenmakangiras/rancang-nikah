<?php

namespace App\Filament\Resources\CulturalPresets\Pages;

use App\Filament\Resources\CulturalPresets\CulturalPresetResource;
use Filament\Actions\DeleteAction;
use Filament\Resources\Pages\EditRecord;

class EditCulturalPreset extends EditRecord
{
    protected static string $resource = CulturalPresetResource::class;

    protected function getHeaderActions(): array
    {
        return [
            DeleteAction::make(),
        ];
    }
}
