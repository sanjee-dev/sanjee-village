<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AssetSetting extends Model
{
    protected $guarded = [];
    protected function casts(): array
    {
        return ['village'=>'array','room'=>'array','character'=>'array','audio'=>'array'];
    }
}
