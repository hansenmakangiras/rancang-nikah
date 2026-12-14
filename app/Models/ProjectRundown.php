<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProjectRundown extends Model
{
    protected $fillable = ['project_id', 'sequence_order', 'time_range', 'title', 'description', 'person_in_charge', 'mc_script'];

    /** @return BelongsTo<Project, $this> */
    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }
}
