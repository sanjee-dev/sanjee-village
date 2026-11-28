<?php

namespace App\Filament\Resources\Profiles\Schemas;

use Filament\Schemas\Schema;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\TagsInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;

class ProfileForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('name')->required(),
                TextInput::make('display_name'),
                TextInput::make('role'),
                TextInput::make('city'),
                TextInput::make('country'),
                Textarea::make('tagline'),
                Textarea::make('bio')->rows(6),
                Textarea::make('short_bio')->rows(3),
                TagsInput::make('interests'),
                Textarea::make('direction'),
                FileUpload::make('profile_image')->disk('public')->directory('portfolio/profile')->image(),
                TextInput::make('profile_image_alt'),
                FileUpload::make('home_hero_image')
                    ->label('Home / Intro hero image')
                    ->disk('public')->directory('portfolio/profile')->image(),
                FileUpload::make('about_section_image')
                    ->label('Basic Mode “A Little About Me” image')
                    ->disk('public')->directory('portfolio/profile')->image(),
                FileUpload::make('about_page_image')
                    ->label('About page hero image')
                    ->disk('public')->directory('portfolio/profile')->image(),
                FileUpload::make('resume')->disk('public')->directory('portfolio/documents')->acceptedFileTypes(['application/pdf']),
                TextInput::make('availability'),
                Toggle::make('is_published')->default(true),
            ]);
    }
}
