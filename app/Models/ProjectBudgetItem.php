<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ProjectBudgetItem extends Model
{
    protected $fillable = ['project_id', 'category', 'item_name', 'estimated_amount', 'actual_amount', 'is_paid'];

    protected $casts = [
        'estimated_amount' => 'integer',
        'actual_amount' => 'integer',
        'is_paid' => 'boolean',
    ];

    /** @return HasMany<ProjectCashEntry, $this> */
    public function cashEntries(): HasMany
    {
        return $this->hasMany(ProjectCashEntry::class, 'budget_item_id');
    }
}
