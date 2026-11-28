<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Testimonial extends Model
{
    protected $guarded = [];
    protected function casts(): array
    {
        return ['sample'=>'boolean','is_published'=>'boolean'];
    }
}
