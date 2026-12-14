<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProjectGuestGift extends Model
{
    protected $fillable = [
        'project_id',
        'project_guest_id',
        'guest_name',
        'gift_type',
        'amount',
        'description',
        'received_on',
    ];

    protected $casts = [
        'amount' => 'integer',
        'received_on' => 'date',
    ];

    /** @return BelongsTo<Project, $this> */
    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    /** @return BelongsTo<ProjectGuest, $this> */
    public function guest(): BelongsTo
    {
        return $this->belongsTo(ProjectGuest::class, 'project_guest_id');
    }
}
