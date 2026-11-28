<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Project extends Model
{
    protected $guarded = [];

    public function screenshots()
    {
        return $this->hasMany(ProjectScreenshot::class)->orderBy('sort_order');
    }

    protected function casts(): array
    {
        return [
            'types' => 'array',
            'tech_stack' => 'array',
            'architecture_layers' => 'array',
            'features' => 'array',
            'challenges' => 'array',
            'learnings' => 'array',
            'links' => 'array',
            'featured' => 'boolean',
            'is_published' => 'boolean',
        ];
    }
}
