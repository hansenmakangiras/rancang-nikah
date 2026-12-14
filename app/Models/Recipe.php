<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Recipe extends Model
{
    protected $fillable = ['cultural_preset_id', 'name', 'category', 'cooking_mode', 'base_portions', 'notes'];

    /** @return BelongsTo<CulturalPreset, $this> */
    public function culturalPreset(): BelongsTo
    {
        return $this->belongsTo(CulturalPreset::class);
    }

    /** @return HasMany<RecipeIngredient, $this> */
    public function ingredients(): HasMany
    {
        return $this->hasMany(RecipeIngredient::class);
    }
}
