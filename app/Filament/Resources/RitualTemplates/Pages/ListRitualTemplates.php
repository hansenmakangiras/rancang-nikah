<?php

namespace App\Filament\Resources\RitualTemplates\Pages;

use App\Filament\Resources\RitualTemplates\RitualTemplateResource;
use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ListRecords;

class ListRitualTemplates extends ListRecords
{
    protected static string $resource = RitualTemplateResource::class;

    protected function getHeaderActions(): array
    {
        return [
            CreateAction::make(),
        ];
    }
}
