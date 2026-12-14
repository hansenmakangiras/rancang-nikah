<?php

namespace App\Filament\Resources\Users\Tables;

use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;

class UsersTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('name')
                    ->label('Nama')
                    ->searchable()
                    ->sortable()
                    ->weight('semibold'),
                TextColumn::make('email')
                    ->label('Email')
                    ->searchable()
                    ->copyable(),
                TextColumn::make('role')
                    ->label('Peran')
                    ->badge()
                    ->formatStateUsing(fn (string $state): string => match ($state) {
                        'admin' => 'Administrator',
                        'partner_b2b' => 'Mitra Vendor B2B',
                        default => 'Pelanggan',
                    })
                    ->color(fn (string $state): string => match ($state) {
                        'admin' => 'danger',
                        'partner_b2b' => 'warning',
                        default => 'success',
                    }),
                TextColumn::make('plan_type')
                    ->label('Paket')
                    ->badge()
                    ->formatStateUsing(fn (string $state): string => match ($state) {
                        'complete_event' => 'Paket Komplit',
                        'partner_monthly' => 'Mitra Bulanan',
                        default => 'Gratis',
                    })
                    ->color(fn (string $state): string => match ($state) {
                        'complete_event' => 'success',
                        'partner_monthly' => 'info',
                        default => 'gray',
                    }),
                TextColumn::make('vendor_business_name')
                    ->label('Usaha Vendor')
                    ->placeholder('—')
                    ->searchable()
                    ->toggleable(),
                TextColumn::make('email_verified_at')
                    ->label('Terverifikasi')
                    ->dateTime('d M Y')
                    ->placeholder('Belum')
                    ->sortable(),
                TextColumn::make('created_at')
                    ->label('Terdaftar')
                    ->dateTime('d M Y')
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->defaultSort('created_at', 'desc')
            ->filters([
                SelectFilter::make('role')
                    ->label('Peran')
                    ->options([
                        'user' => 'Pelanggan',
                        'partner_b2b' => 'Mitra Vendor B2B',
                        'admin' => 'Administrator',
                    ]),
                SelectFilter::make('plan_type')
                    ->label('Paket')
                    ->options([
                        'free' => 'Gratis',
                        'complete_event' => 'Paket Komplit',
                        'partner_monthly' => 'Mitra Bulanan',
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
