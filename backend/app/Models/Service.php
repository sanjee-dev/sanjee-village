<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Service extends Model
{
    protected $guarded = [];
    protected function casts(): array
    {
        return ['skill_ids'=>'array','is_published'=>'boolean'];
    }
}
