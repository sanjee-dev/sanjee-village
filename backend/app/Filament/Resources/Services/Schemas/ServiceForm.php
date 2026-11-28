<?php

namespace App\Filament\Resources\Services\Schemas;

use Filament\Schemas\Schema;
use Filament\Forms\Components\TagsInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;

class ServiceForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('stable_id')->required()->unique(ignoreRecord: true),
                TextInput::make('title')->required(),
                Textarea::make('description'),
                TextInput::make('icon'),
                TagsInput::make('skill_ids'),
                TextInput::make('sort_order')->numeric()->default(0),
                Toggle::make('is_published')->default(true),
            ]);
    }
}
