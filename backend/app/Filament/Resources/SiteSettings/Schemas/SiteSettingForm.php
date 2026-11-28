<?php

namespace App\Filament\Resources\SiteSettings\Schemas;

use Filament\Schemas\Schema;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;

class SiteSettingForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('title'),
                TextInput::make('site_label'),
                Textarea::make('description'),
                TextInput::make('lang')->default('en'),
                Toggle::make('cta_duck')->default(true),
                Toggle::make('mascot')->default(true),
                Textarea::make('services_intro'),
                Textarea::make('tools_intro'),
            ]);
    }
}
