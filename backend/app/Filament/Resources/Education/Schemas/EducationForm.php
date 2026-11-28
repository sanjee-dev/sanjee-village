<?php

namespace App\Filament\Resources\Education\Schemas;

use Filament\Schemas\Schema;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\TagsInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;

class EducationForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('stable_id')->required()->unique(ignoreRecord: true),
                TextInput::make('institution')->required(),
                TextInput::make('qualification'),
                TextInput::make('field'),
                TextInput::make('location'),
                FileUpload::make('logo')->disk('public')->directory('portfolio/education')->image(),
                TextInput::make('logo_alt'),
                TextInput::make('start_date'),
                TextInput::make('end_date'),
                Toggle::make('current'),
                TextInput::make('grade'),
                Textarea::make('description'),
                TagsInput::make('knowledge'),
                TagsInput::make('highlights'),
                Repeater::make('media')->schema([
                    TextInput::make('title'),
                    FileUpload::make('image')->disk('public')->directory('portfolio/education')->image(),
                    TextInput::make('url')->url(),
                ])->columns(3)->collapsible(),
                TextInput::make('sort_order')->numeric()->default(0),
                Toggle::make('is_published')->default(true),
            ]);
    }
}
