<?php

namespace App\Filament\Resources\Users\Schemas;

use Filament\Forms\Components\DateTimePicker;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;

class UserForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                Section::make('Informasi Akun')
                    ->columns(2)
                    ->schema([
                        TextInput::make('name')
                            ->label('Nama Lengkap')
                            ->required()
                            ->maxLength(255),
                        TextInput::make('email')
                            ->label('Alamat Email')
                            ->email()
                            ->unique(ignoreRecord: true)
                            ->required()
                            ->maxLength(255),
                        TextInput::make('password')
                            ->label('Kata Sandi')
                            ->password()
                            ->revealable()
                            ->dehydrated(fn (?string $state): bool => filled($state))
                            ->required(fn (string $operation): bool => $operation === 'create')
                            ->helperText('Kosongkan saat mengedit jika tidak ingin mengganti kata sandi.'),
                        DateTimePicker::make('email_verified_at')
                            ->label('Email Terverifikasi Pada'),
                    ]),
                Section::make('Peran & Paket Langganan')
                    ->columns(2)
                    ->schema([
                        Select::make('role')
                            ->label('Peran Pengguna')
                            ->options([
                                'user' => 'Pelanggan (Pengantin / Panitia)',
                                'partner_b2b' => 'Mitra Vendor B2B',
                                'admin' => 'Administrator',
                            ])
                            ->default('user')
                            ->native(false)
                            ->required(),
                        Select::make('plan_type')
                            ->label('Paket Langganan')
                            ->options([
                                'free' => 'Gratis',
                                'complete_event' => 'Paket Komplit (Sekali Bayar)',
                                'partner_monthly' => 'Mitra Vendor (Bulanan)',
                            ])
                            ->default('free')
                            ->native(false)
                            ->required(),
                        TextInput::make('vendor_business_name')
                            ->label('Nama Usaha Vendor (Opsional)')
                            ->placeholder('Contoh: Griya Rias Indo Botting Makassar')
                            ->maxLength(255),
                        TextInput::make('vendor_category')
                            ->label('Kategori Vendor (Opsional)')
                            ->placeholder('MUA / Percetakan / Wedding Organizer')
                            ->maxLength(255),
                    ]),
            ]);
    }
}
