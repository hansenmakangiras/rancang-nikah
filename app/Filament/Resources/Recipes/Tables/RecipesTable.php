<?php

namespace App\Filament\Resources\Recipes\Tables;

use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;

class RecipesTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('name')
                    ->label('Nama Menu / Hidangan')
                    ->searchable()
                    ->sortable()
                    ->weight('semibold'),
                TextColumn::make('culturalPreset.name')
                    ->label('Preset Budaya')
                    ->searchable()
                    ->sortable(),
                TextColumn::make('category')
                    ->label('Kategori')
                    ->badge()
                    ->formatStateUsing(fn (string $state): string => match ($state) {
                        'staple' => 'Makanan Pokok',
                        'main_meat' => 'Lauk Daging',
                        'main_poultry' => 'Lauk Unggas',
                        'side_dish' => 'Pendamping',
                        'traditional_cake' => 'Kue Bosara',
                        'beverage' => 'Minuman',
                        default => $state,
                    })
                    ->color(fn (string $state): string => match ($state) {
                        'main_meat', 'main_poultry' => 'danger',
                        'traditional_cake' => 'warning',
                        'staple' => 'success',
                        default => 'info',
                    }),
                TextColumn::make('cooking_mode')
                    ->label('Mode')
                    ->badge()
                    ->formatStateUsing(fn (string $state): string => $state === 'self_cook' ? 'Masak Sendiri' : 'Katering')
                    ->color(fn (string $state): string => $state === 'self_cook' ? 'success' : 'primary'),
                TextColumn::make('ingredients_count')
                    ->label('Jumlah Bahan')
                    ->counts('ingredients')
                    ->suffix(' bahan')
                    ->sortable(),
                TextColumn::make('base_portions')
                    ->label('Basis')
                    ->numeric()
                    ->suffix(' porsi')
                    ->sortable(),
            ])
            ->filters([
                SelectFilter::make('cultural_preset_id')
                    ->label('Preset Budaya')
                    ->relationship('culturalPreset', 'name'),
                SelectFilter::make('category')
                    ->label('Kategori')
                    ->options([
                        'staple' => 'Makanan Pokok',
                        'main_meat' => 'Lauk Daging',
                        'main_poultry' => 'Lauk Unggas',
                        'side_dish' => 'Pendamping',
                        'traditional_cake' => 'Kue Bosara',
                        'beverage' => 'Minuman',
                    ]),
            ])
            ->recordActions([
                EditAction::make(),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make(),
                ]),
            ]);
    }
}
