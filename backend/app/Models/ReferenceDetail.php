<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ReferenceDetail extends Model
{
    protected $guarded = [];

    protected function casts(): array
    {
        return ['is_published' => 'boolean'];
    }
}
