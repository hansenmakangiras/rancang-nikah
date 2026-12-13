<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProjectGuest extends Model
{
    protected $fillable = ['project_id', 'name', 'phone', 'rsvp_status', 'pax_count', 'gift_amount', 'gift_notes'];
}
