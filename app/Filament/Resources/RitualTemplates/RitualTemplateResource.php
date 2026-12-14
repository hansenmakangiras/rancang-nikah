<?php

namespace App\Filament\Resources\RitualTemplates;

use App\Filament\Resources\RitualTemplates\Pages\CreateRitualTemplate;
use App\Filament\Resources\RitualTemplates\Pages\EditRitualTemplate;
use App\Filament\Resources\RitualTemplates\Pages\ListRitualTemplates;
use App\Filament\Resources\RitualTemplates\Schemas\RitualTemplateForm;
use App\Filament\Resources\RitualTemplates\Tables\RitualTemplatesTable;
use App\Models\RitualTemplate;
use BackedEnum;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Table;
use UnitEnum;

class RitualTemplateResource extends Resource
{
    protected static ?string $model = RitualTemplate::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedClipboardDocumentList;

    protected static string|UnitEnum|null $navigationGroup = 'Master Data Adat & Dapur';

    protected static ?string $navigationLabel = 'Template Rundown & MC';

    protected static ?string $modelLabel = 'Template Ritual';

    protected static ?string $pluralModelLabel = 'Template Rundown & MC';

    protected static ?string $recordTitleAttribute = 'title';

    protected static ?int $navigationSort = 3;

    public static function form(Schema $schema): Schema
    {
        return RitualTemplateForm::configure($schema);
    }

    public static function table(Table $table): Table
    {
        return RitualTemplatesTable::configure($table);
    }

    public static function getRelations(): array
    {
        return [
            //
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => ListRitualTemplates::route('/'),
            'create' => CreateRitualTemplate::route('/create'),
            'edit' => EditRitualTemplate::route('/{record}/edit'),
        ];
    }
}
