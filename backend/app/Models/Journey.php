<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Journey extends Model
{
    protected $guarded = [];
    protected function casts(): array
    {
        return ['pin_x'=>'float','pin_y'=>'float','is_published'=>'boolean'];
    }
}
