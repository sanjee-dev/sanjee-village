<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DeveloperRoomObject extends Model
{
    protected $guarded = [];
    protected function casts(): array
    {
        return ['is_visible' => 'boolean'];
    }
}
