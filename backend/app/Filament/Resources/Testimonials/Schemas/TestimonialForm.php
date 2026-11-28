<?php

namespace App\Filament\Resources\Testimonials\Schemas;

use Filament\Schemas\Schema;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;

class TestimonialForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('stable_id')->required()->unique(ignoreRecord: true),
                Textarea::make('quote')->required()->rows(5),
                TextInput::make('name')->required(),
                TextInput::make('role'),
                TextInput::make('company'),
                TextInput::make('url')->url(),
                Toggle::make('sample'),
                TextInput::make('sort_order')->numeric()->default(0),
                Toggle::make('is_published')->default(true),
            ]);
    }
}
