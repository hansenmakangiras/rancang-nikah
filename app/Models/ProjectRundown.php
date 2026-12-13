<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProjectRundown extends Model
{
    protected $fillable = ['project_id', 'sequence_order', 'time_range', 'title', 'description', 'person_in_charge', 'mc_script'];
}
