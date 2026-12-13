<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CulturalPreset extends Model
{
    protected $fillable = ['name', 'slug', 'dowry_term', 'guest_multiplier', 'is_active'];

    public function recipes(): HasMany
    {
        return $this->hasMany(Recipe::class);
    }

    public function ritualTemplates(): HasMany
    {
        return $this->hasMany(RitualTemplate::class)->orderBy('sequence_order');
    }
}
