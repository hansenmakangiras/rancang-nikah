<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProjectBudgetItem extends Model
{
    protected $fillable = ['project_id', 'category', 'item_name', 'estimated_amount', 'actual_amount', 'is_paid'];
}
