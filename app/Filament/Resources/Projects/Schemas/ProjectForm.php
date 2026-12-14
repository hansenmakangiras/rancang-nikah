<?php

namespace App\Filament\Resources\Projects\Schemas;

use Filament\Forms\Components\DatePicker;
use Filament\Forms\Components\DateTimePicker;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;

class ProjectForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                Section::make('Pemilik & Konsep Acara')
                    ->columns(2)
                    ->schema([
                        Select::make('user_id')
                            ->label('Pemilik Akun')
                            ->relationship('user', 'name')
                            ->searchable()
                            ->preload()
                            ->required(),
                        Select::make('cultural_preset_id')
                            ->label('Preset Budaya')
                            ->relationship('culturalPreset', 'name')
                            ->native(false)
                            ->required(),
                        Select::make('concept_type')
                            ->label('Konsep Acara')
                            ->options([
                                'adat' => 'Adat Penuh',
                                'modern' => 'Modern / Nasional',
                                'hybrid' => 'Hybrid (Adat + Modern)',
                            ])
                            ->default('adat')
                            ->native(false)
                            ->required(),
                        Select::make('catering_mode')
                            ->label('Mode Konsumsi')
                            ->options([
                                'self_cook' => 'Masak Sendiri (Saro)',
                                'catering' => 'Katering / Gedung',
                            ])
                            ->default('self_cook')
                            ->native(false)
                            ->required(),
                        TextInput::make('slug')
                            ->label('Slug URL Undangan')
                            ->unique(ignoreRecord: true)
                            ->required(),
                        Toggle::make('is_paid')
                            ->label('Paket Komplit Aktif (Sudah Bayar)')
                            ->inline(false)
                            ->required(),
                    ]),
                Section::make('Data Mempelai & Keluarga')
                    ->columns(2)
                    ->schema([
                        TextInput::make('groom_title')
                            ->label('Gelar Mempelai Pria')
                            ->placeholder('Contoh: Andi'),
                        TextInput::make('bride_title')
                            ->label('Gelar Mempelai Wanita')
                            ->placeholder('Contoh: Sitti'),
                        TextInput::make('groom_full_name')
                            ->label('Nama Lengkap Mempelai Pria')
                            ->required(),
                        TextInput::make('bride_full_name')
                            ->label('Nama Lengkap Mempelai Wanita')
                            ->required(),
                        TextInput::make('groom_nickname')
                            ->label('Panggilan Mempelai Pria')
                            ->required(),
                        TextInput::make('bride_nickname')
                            ->label('Panggilan Mempelai Wanita')
                            ->required(),
                        TextInput::make('groom_parents')
                            ->label('Orang Tua Mempelai Pria')
                            ->required(),
                        TextInput::make('bride_parents')
                            ->label('Orang Tua Mempelai Wanita')
                            ->required(),
                        Textarea::make('co_hosts')
                            ->label('Turut Mengundang')
                            ->rows(2)
                            ->columnSpanFull(),
                    ]),
                Section::make('Jadwal, Lokasi & Estimasi Tamu')
                    ->columns(3)
                    ->schema([
                        DatePicker::make('event_date')
                            ->label('Tanggal Utama Acara'),
                        TextInput::make('akad_time')
                            ->label('Jam Akad Nikah')
                            ->required()
                            ->default('09.00 WITA - Selesai'),
                        TextInput::make('resepsi_time')
                            ->label('Jam Resepsi')
                            ->required()
                            ->default('11.00 WITA - Selesai'),
                        TextInput::make('venue_name')
                            ->label('Nama Gedung / Lokasi')
                            ->columnSpan(2),
                        TextInput::make('invitation_theme')
                            ->label('Tema Undangan')
                            ->required()
                            ->default('lipak-sabbe-emerald'),
                        Textarea::make('venue_address')
                            ->label('Alamat Lengkap Lokasi')
                            ->rows(2)
                            ->columnSpanFull(),
                        TextInput::make('maps_url')
                            ->label('Tautan Google Maps')
                            ->url()
                            ->columnSpanFull(),
                        TextInput::make('invitation_count')
                            ->label('Jumlah Undangan')
                            ->required()
                            ->numeric()
                            ->default(100),
                        TextInput::make('guest_multiplier')
                            ->label('Rasio Pengali Tamu')
                            ->required()
                            ->numeric()
                            ->default(2.5),
                        TextInput::make('estimated_portions')
                            ->label('Estimasi Total Porsi')
                            ->required()
                            ->numeric()
                            ->default(250),
                    ]),
                Section::make('Status Pengaturan Awal')
                    ->columns(2)
                    ->collapsed()
                    ->schema([
                        TextInput::make('onboarding_step')
                            ->label('Langkah Onboarding Terakhir')
                            ->required()
                            ->numeric()
                            ->default(0),
                        DateTimePicker::make('onboarding_completed_at')
                            ->label('Onboarding Selesai Pada'),
                    ]),
            ]);
    }
}
