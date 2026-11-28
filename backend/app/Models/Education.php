<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Education extends Model
{
    protected $guarded = [];
    protected function casts(): array
    {
        return ['knowledge'=>'array','highlights'=>'array','media'=>'array','current'=>'boolean','is_published'=>'boolean'];
    }
}
