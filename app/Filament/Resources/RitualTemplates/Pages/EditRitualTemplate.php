<?php

namespace App\Filament\Resources\RitualTemplates\Pages;

use App\Filament\Resources\RitualTemplates\RitualTemplateResource;
use Filament\Actions\DeleteAction;
use Filament\Resources\Pages\EditRecord;

class EditRitualTemplate extends EditRecord
{
    protected static string $resource = RitualTemplateResource::class;

    protected function getHeaderActions(): array
    {
        return [
            DeleteAction::make(),
        ];
    }
}
