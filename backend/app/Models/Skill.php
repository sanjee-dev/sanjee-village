<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Skill extends Model
{
    protected $guarded = [];
    protected function casts(): array
    {
        return ['on_bookshelf'=>'boolean','is_published'=>'boolean'];
    }
}
