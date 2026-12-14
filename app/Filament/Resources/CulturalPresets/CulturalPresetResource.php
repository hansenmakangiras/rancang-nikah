<?php

namespace App\Filament\Resources\CulturalPresets;

use App\Filament\Resources\CulturalPresets\Pages\CreateCulturalPreset;
use App\Filament\Resources\CulturalPresets\Pages\EditCulturalPreset;
use App\Filament\Resources\CulturalPresets\Pages\ListCulturalPresets;
use App\Filament\Resources\CulturalPresets\Schemas\CulturalPresetForm;
use App\Filament\Resources\CulturalPresets\Tables\CulturalPresetsTable;
use App\Models\CulturalPreset;
use BackedEnum;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Table;
use UnitEnum;

class CulturalPresetResource extends Resource
{
    protected static ?string $model = CulturalPreset::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedSparkles;

    protected static string|UnitEnum|null $navigationGroup = 'Master Data Adat & Dapur';

    protected static ?string $navigationLabel = 'Preset Budaya';

    protected static ?string $modelLabel = 'Preset Budaya';

    protected static ?string $pluralModelLabel = 'Preset Budaya';

    protected static ?string $recordTitleAttribute = 'name';

    protected static ?int $navigationSort = 1;

    public static function form(Schema $schema): Schema
    {
        return CulturalPresetForm::configure($schema);
    }

    public static function table(Table $table): Table
    {
        return CulturalPresetsTable::configure($table);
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
            'index' => ListCulturalPresets::route('/'),
            'create' => CreateCulturalPreset::route('/create'),
            'edit' => EditCulturalPreset::route('/{record}/edit'),
        ];
    }
}
