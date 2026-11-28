<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Achievement extends Model
{
    protected $guarded = [];
    protected function casts(): array
    {
        return ['skills'=>'array','media'=>'array','members'=>'array','solo'=>'boolean','is_published'=>'boolean'];
    }
}
