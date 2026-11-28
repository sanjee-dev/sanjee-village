<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Page extends Model
{
    protected $guarded = [];
    protected function casts(): array
    {
        return ['enabled_sections' => 'array', 'is_visible' => 'boolean'];
    }
}
