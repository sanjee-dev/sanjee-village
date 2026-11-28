<?php

namespace App\Filament\Resources\Achievements\Schemas;

use Filament\Schemas\Schema;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\TagsInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;

class AchievementForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('stable_id')->required()->unique(ignoreRecord: true),
                TextInput::make('title')->required(),
                TextInput::make('place'),
                TextInput::make('issuer'),
                TextInput::make('date'),
                Textarea::make('description'),
                TagsInput::make('skills'),
                Repeater::make('media')->schema([
                    TextInput::make('title'),
                    FileUpload::make('image')->disk('public')->directory('portfolio/achievements')->image(),
                    TextInput::make('url')->url(),
                ])->columns(3)->collapsible(),
                Toggle::make('solo'),
                TextInput::make('team_name'),
                TagsInput::make('members'),
                TextInput::make('url')->url(),
                TextInput::make('sort_order')->numeric()->default(0),
                Toggle::make('is_published')->default(true),
            ]);
    }
}
