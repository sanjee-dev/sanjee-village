<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SiteSetting extends Model
{
    protected $guarded = [];

    protected function casts(): array
    {
        return ['cta_duck' => 'boolean', 'mascot' => 'boolean'];
    }
}
