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
        'groom_title',
        'groom_nickname',
        'groom_parents',
        'bride_full_name',
        'bride_title',
        'bride_nickname',
        'bride_parents',
        'co_hosts',
        'invitation_count',
        'estimated_portions',
        'guest_multiplier',
        'event_date',
        'akad_time',
        'resepsi_time',
        'venue_name',
        'venue_address',
        'maps_url',
        'invitation_theme',
        'is_paid',
        'onboarding_step',
        'onboarding_completed_at',
    ];

    protected $casts = [
        'event_date' => 'date',
        'is_paid' => 'boolean',
        'guest_multiplier' => 'float',
        'onboarding_completed_at' => 'datetime',
    ];

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** @return BelongsTo<CulturalPreset, $this> */
    public function culturalPreset(): BelongsTo
    {
        return $this->belongsTo(CulturalPreset::class);
    }

    /** @return HasMany<ProjectBudgetItem, $this> */
    public function budgetItems(): HasMany
    {
        return $this->hasMany(ProjectBudgetItem::class);
    }

    /** @return HasMany<ProjectCashEntry, $this> */
    public function cashEntries(): HasMany
    {
        return $this->hasMany(ProjectCashEntry::class);
    }

    /** @return HasMany<ProjectGuestGift, $this> */
    public function guestGifts(): HasMany
    {
        return $this->hasMany(ProjectGuestGift::class);
    }

    /** @return HasMany<ProjectRundown, $this> */
    public function rundowns(): HasMany
    {
        return $this->hasMany(ProjectRundown::class)->orderBy('sequence_order');
    }

    /** @return HasMany<ProjectGuest, $this> */
    public function guests(): HasMany
    {
        return $this->hasMany(ProjectGuest::class);
    }

    /** @return HasMany<ProjectMember, $this> */
    public function members(): HasMany
    {
        return $this->hasMany(ProjectMember::class);
    }

    /** @return HasMany<ProjectChecklistItem, $this> */
    public function checklistItems(): HasMany
    {
        return $this->hasMany(ProjectChecklistItem::class)->orderBy('id');
    }

    /** @return HasMany<ProjectEvent, $this> */
    public function events(): HasMany
    {
        return $this->hasMany(ProjectEvent::class);
    }
}
