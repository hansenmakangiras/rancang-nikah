<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProjectCashEntry extends Model
{
    protected $fillable = [
        'project_id',
        'budget_item_id',
        'project_guest_gift_id',
        'type',
        'source',
        'description',
        'amount',
        'occurred_on',
    ];

    protected $casts = [
        'amount' => 'integer',
        'occurred_on' => 'date',
    ];

    /** @return BelongsTo<Project, $this> */
    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    /** @return BelongsTo<ProjectBudgetItem, $this> */
    public function budgetItem(): BelongsTo
    {
        return $this->belongsTo(ProjectBudgetItem::class, 'budget_item_id');
    }

    /** @return BelongsTo<ProjectGuestGift, $this> */
    public function guestGift(): BelongsTo
    {
        return $this->belongsTo(ProjectGuestGift::class);
    }
}
