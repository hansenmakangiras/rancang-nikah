<?php

namespace App\Filament\Resources\Recipes\Schemas;

use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;

class RecipeForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                Section::make('Informasi Menu & Resep')
                    ->columns(2)
                    ->schema([
                        Select::make('cultural_preset_id')
                            ->label('Preset Budaya')
                            ->relationship('culturalPreset', 'name')
                            ->native(false)
                            ->required(),
                        TextInput::make('name')
                            ->label('Nama Menu / Hidangan')
                            ->placeholder('Contoh: Toppalada Daging Sapi Khas Bugis')
                            ->required()
                            ->maxLength(255),
                        Select::make('category')
                            ->label('Kategori Hidangan')
                            ->options([
                                'staple' => 'Makanan Pokok (Nasi & Pelengkap)',
                                'main_meat' => 'Lauk Utama Daging',
                                'main_poultry' => 'Lauk Utama Unggas',
                                'side_dish' => 'Lauk Pendamping / Sayur',
                                'traditional_cake' => 'Kue Tradisional / Bosara',
                                'beverage' => 'Minuman',
                            ])
                            ->native(false)
                            ->required(),
                        Select::make('cooking_mode')
                            ->label('Mode Masak')
                            ->options([
                                'self_cook' => 'Masak Sendiri (Saro)',
                                'catering' => 'Katering / Pondokan',
                            ])
                            ->default('self_cook')
                            ->native(false)
                            ->required(),
                        TextInput::make('base_portions')
                            ->label('Basis Porsi Perhitungan')
                            ->numeric()
                            ->default(100)
                            ->suffix('porsi')
                            ->required(),
                        Textarea::make('notes')
                            ->label('Catatan Dapur / Katering')
                            ->rows(2)
                            ->columnSpanFull(),
                    ]),
                Section::make('Takaran Bahan Baku Pasar (per Basis Porsi)')
                    ->schema([
                        Repeater::make('ingredients')
                            ->relationship()
                            ->hiddenLabel()
                            ->schema([
                                TextInput::make('name')
                                    ->label('Nama Bahan')
                                    ->required()
                                    ->columnSpan(2),
                                TextInput::make('quantity_per_base')
                                    ->label('Takaran')
                                    ->numeric()
                                    ->required(),
                                TextInput::make('unit')
                                    ->label('Satuan')
                                    ->placeholder('kg / ekor / liter')
                                    ->required(),
                                Select::make('shopping_phase')
                                    ->label('Jadwal Belanja')
                                    ->options([
                                        'dry_h_minus_2' => 'Bahan Kering (H-2)',
                                        'fresh_h_minus_1' => 'Bahan Segar (H-1)',
                                    ])
                                    ->default('fresh_h_minus_1')
                                    ->native(false)
                                    ->required(),
                                TextInput::make('estimated_unit_price')
                                    ->label('Harga Satuan (Rp)')
                                    ->numeric()
                                    ->prefix('Rp')
                                    ->default(0)
                                    ->required(),
                            ])
                            ->columns(6)
                            ->defaultItems(0)
                            ->addActionLabel('Tambah Bahan Baku'),
                    ]),
            ]);
    }
}
