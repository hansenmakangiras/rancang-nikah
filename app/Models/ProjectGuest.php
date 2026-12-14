<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class ProjectGuest extends Model
{
    protected $fillable = ['project_id', 'name', 'phone', 'rsvp_status', 'pax_count', 'gift_amount', 'gift_notes'];

    protected $hidden = ['rsvp_token'];

    protected static function booted(): void
    {
        static::creating(function (ProjectGuest $guest): void {
            if (! filled($guest->rsvp_token)) {
                $guest->rsvp_token = Str::random(64);
            }
        });
    }

    /** @return BelongsTo<Project, $this> */
    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    /** @return HasMany<ProjectGuestGift, $this> */
    public function gifts(): HasMany
    {
        return $this->hasMany(ProjectGuestGift::class);
    }
}
