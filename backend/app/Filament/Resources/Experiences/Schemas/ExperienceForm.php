<?php

namespace App\Filament\Resources\Experiences\Schemas;

use Filament\Schemas\Schema;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\TagsInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;

class ExperienceForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('stable_id')->required()->unique(ignoreRecord: true),
                TextInput::make('company')->required(),
                TextInput::make('company_url')->url(),
                FileUpload::make('logo')->disk('public')->directory('portfolio/experience')->image(),
                TextInput::make('logo_alt'),
                TextInput::make('title')->required(),
                TextInput::make('employment_type'),
                TextInput::make('location'),
                TextInput::make('work_arrangement'),
                TextInput::make('start_date'),
                TextInput::make('end_date'),
                Toggle::make('current'),
                Textarea::make('description'),
                TagsInput::make('responsibilities'),
                TagsInput::make('achievements'),
                TagsInput::make('technologies'),
                TagsInput::make('skills'),
                Repeater::make('media')->schema([
                    TextInput::make('title'),
                    FileUpload::make('image')->disk('public')->directory('portfolio/experience')->image(),
                    TextInput::make('url')->url(),
                ])->columns(3)->collapsible(),
                TextInput::make('sort_order')->numeric()->default(0),
                Toggle::make('is_published')->default(true),
            ]);
    }
}
