<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Project extends Model
{
    protected $fillable = [
        'user_id',
        'cultural_preset_id',
        'concept_type',
        'catering_mode',
        'slug',
        'groom_full_name',
        'groom_nickname',
        'groom_parents',
        'bride_full_name',
        'bride_nickname',
        'bride_parents',
        'co_hosts',
        'invitation_count',
        'estimated_portions',
        'event_date',
        'akad_time',
        'resepsi_time',
        'venue_name',
        'venue_address',
        'maps_url',
        'invitation_theme',
        'is_paid',
    ];

    protected $casts = [
        'event_date' => 'date',
        'is_paid' => 'boolean',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function culturalPreset(): BelongsTo
    {
        return $this->belongsTo(CulturalPreset::class);
    }

    public function budgetItems(): HasMany
    {
        return $this->hasMany(ProjectBudgetItem::class);
    }

    public function rundowns(): HasMany
    {
        return $this->hasMany(ProjectRundown::class)->orderBy('sequence_order');
    }

    public function guests(): HasMany
    {
        return $this->hasMany(ProjectGuest::class);
    }
}
