<?php

namespace App\Filament\Resources\CulturalPresets\Schemas;

use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;

class CulturalPresetForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                Section::make('Detail Preset Budaya')
                    ->columns(2)
                    ->schema([
                        TextInput::make('name')
                            ->label('Nama Preset Budaya')
                            ->placeholder('Contoh: Adat Bugis-Makassar')
                            ->required()
                            ->maxLength(255),
                        TextInput::make('slug')
                            ->label('Slug')
                            ->unique(ignoreRecord: true)
                            ->required()
                            ->maxLength(255),
                        TextInput::make('dowry_term')
                            ->label('Istilah Mahar / Uang Belanja Adat')
                            ->placeholder('Contoh: Uang Panai (Dui Menre) & Sompa')
                            ->maxLength(255),
                        TextInput::make('guest_multiplier')
                            ->label('Rasio Pengali Tamu Default')
                            ->numeric()
                            ->step(0.1)
                            ->default(2.5)
                            ->required(),
                        Toggle::make('is_active')
                            ->label('Aktif Ditampilkan ke Pelanggan')
                            ->default(true)
                            ->inline(false)
                            ->required(),
                    ]),
            ]);
    }
}
