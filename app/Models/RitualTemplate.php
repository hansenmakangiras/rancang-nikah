<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RitualTemplate extends Model
{
    protected $fillable = [
        'cultural_preset_id',
        'event_mode',
        'sequence_order',
        'title',
        'default_time_range',
        'description',
        'mc_script_template',
    ];

    /** @return BelongsTo<CulturalPreset, $this> */
    public function culturalPreset(): BelongsTo
    {
        return $this->belongsTo(CulturalPreset::class);
    }
}
