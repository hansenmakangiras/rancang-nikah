<?php

namespace App\Filament\Resources\RitualTemplates\Schemas;

use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;

class RitualTemplateForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                Section::make('Pengaturan Sesi Ritual')
                    ->columns(2)
                    ->schema([
                        Select::make('cultural_preset_id')
                            ->label('Preset Budaya')
                            ->relationship('culturalPreset', 'name')
                            ->native(false)
                            ->required(),
                        Select::make('event_mode')
                            ->label('Format Pelaksanaan')
                            ->options([
                                'combined_one_day' => 'Gabungan 1 Hari',
                                'separate_days' => 'Hari Terpisah (Mappacci + Resepsi)',
                            ])
                            ->default('combined_one_day')
                            ->native(false)
                            ->required(),
                        TextInput::make('sequence_order')
                            ->label('Urutan Prosesi')
                            ->numeric()
                            ->default(1)
                            ->required(),
                        TextInput::make('default_time_range')
                            ->label('Rentang Jam Default')
                            ->placeholder('Contoh: 09:00 - 10:30 WITA')
                            ->required(),
                        TextInput::make('title')
                            ->label('Judul Sesi / Prosesi')
                            ->placeholder('Contoh: Prosesi Mappacci (Malam Pacar)')
                            ->required()
                            ->columnSpanFull(),
                        Textarea::make('description')
                            ->label('Deskripsi Singkat Acara')
                            ->rows(3)
                            ->columnSpanFull(),
                    ]),
                Section::make('Draf Naskah Cue Card MC')
                    ->schema([
                        Textarea::make('mc_script_template')
                            ->label('Template Naskah MC')
                            ->helperText('Anda dapat menyertakan placeholder seperti {groom_name}, {bride_name}, {venue_name}.')
                            ->rows(6)
                            ->columnSpanFull(),
                    ]),
            ]);
    }
}
