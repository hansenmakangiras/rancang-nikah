<?php

namespace App\Filament\Resources\Projects\Tables;

use App\Models\Project;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Table;

class ProjectsTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('groom_nickname')
                    ->label('Pasangan Mempelai')
                    ->formatStateUsing(fn (Project $record): string => trim("{$record->groom_nickname} & {$record->bride_nickname}"))
                    ->description(fn (Project $record): string => $record->venue_name ?: 'Lokasi belum diisi')
                    ->searchable(['groom_nickname', 'bride_nickname', 'groom_full_name', 'bride_full_name', 'slug'])
                    ->weight('semibold'),
                TextColumn::make('user.name')
                    ->label('Pemilik Akun')
                    ->searchable()
                    ->sortable(),
                TextColumn::make('concept_type')
                    ->label('Konsep')
                    ->badge()
                    ->formatStateUsing(fn (string $state): string => match ($state) {
                        'adat' => 'Adat Penuh',
                        'modern' => 'Modern',
                        'hybrid' => 'Hybrid',
                        default => $state,
                    })
                    ->color(fn (string $state): string => match ($state) {
                        'adat' => 'danger',
                        'modern' => 'info',
                        'hybrid' => 'warning',
                        default => 'gray',
                    }),
                TextColumn::make('catering_mode')
                    ->label('Konsumsi')
                    ->badge()
                    ->formatStateUsing(fn (string $state): string => $state === 'self_cook' ? 'Masak Sendiri (Saro)' : 'Katering')
                    ->color(fn (string $state): string => $state === 'self_cook' ? 'success' : 'primary'),
                TextColumn::make('event_date')
                    ->label('Tanggal Acara')
                    ->date('d M Y')
                    ->placeholder('Belum diatur')
                    ->sortable(),
                TextColumn::make('estimated_portions')
                    ->label('Porsi')
                    ->numeric()
                    ->suffix(' porsi')
                    ->sortable(),
                IconColumn::make('is_paid')
                    ->label('Komplit')
                    ->boolean()
                    ->sortable(),
                TextColumn::make('slug')
                    ->label('Slug Undangan')
                    ->searchable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('created_at')
                    ->label('Dibuat')
                    ->dateTime('d M Y')
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->defaultSort('updated_at', 'desc')
            ->filters([
                SelectFilter::make('concept_type')
                    ->label('Konsep Acara')
                    ->options([
                        'adat' => 'Adat Penuh',
                        'modern' => 'Modern / Nasional',
                        'hybrid' => 'Hybrid',
                    ]),
                SelectFilter::make('catering_mode')
                    ->label('Mode Konsumsi')
                    ->options([
                        'self_cook' => 'Masak Sendiri (Saro)',
                        'catering' => 'Katering',
                    ]),
                TernaryFilter::make('is_paid')
                    ->label('Status Paket Komplit'),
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
