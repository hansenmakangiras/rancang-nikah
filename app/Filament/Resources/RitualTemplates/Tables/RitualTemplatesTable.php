<?php

namespace App\Filament\Resources\RitualTemplates\Tables;

use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;

class RitualTemplatesTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('sequence_order')
                    ->label('#')
                    ->numeric()
                    ->sortable()
                    ->alignCenter(),
                TextColumn::make('title')
                    ->label('Nama Prosesi / Sesi')
                    ->searchable()
                    ->sortable()
                    ->weight('semibold'),
                TextColumn::make('culturalPreset.name')
                    ->label('Preset Budaya')
                    ->searchable()
                    ->sortable(),
                TextColumn::make('event_mode')
                    ->label('Format')
                    ->badge()
                    ->formatStateUsing(fn (string $state): string => $state === 'combined_one_day' ? 'Gabungan 1 Hari' : 'Hari Terpisah')
                    ->color(fn (string $state): string => $state === 'combined_one_day' ? 'success' : 'warning'),
                TextColumn::make('default_time_range')
                    ->label('Jam Default')
                    ->searchable(),
            ])
            ->defaultSort('sequence_order')
            ->filters([
                SelectFilter::make('cultural_preset_id')
                    ->label('Preset Budaya')
                    ->relationship('culturalPreset', 'name'),
                SelectFilter::make('event_mode')
                    ->label('Format Acara')
                    ->options([
                        'combined_one_day' => 'Gabungan 1 Hari',
                        'separate_days' => 'Hari Terpisah',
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
