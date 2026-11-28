<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Experience extends Model
{
    protected $guarded = [];
    protected function casts(): array
    {
        return ['responsibilities'=>'array','achievements'=>'array','technologies'=>'array','skills'=>'array','media'=>'array','current'=>'boolean','is_published'=>'boolean'];
    }
}
