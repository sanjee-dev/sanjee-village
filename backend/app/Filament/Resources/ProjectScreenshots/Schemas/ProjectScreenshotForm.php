<?php

namespace App\Filament\Resources\ProjectScreenshots\Schemas;

use Filament\Schemas\Schema;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;

class ProjectScreenshotForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                Select::make('project_id')
                    ->relationship('project', 'name')
                    ->searchable()
                    ->preload()
                    ->required(),
                FileUpload::make('src')
                    ->label('Screenshot')
                    ->disk('public')
                    ->directory('portfolio/projects/screenshots')
                    ->image()
                    ->required(),
                TextInput::make('alt')->label('Alt text'),
                TextInput::make('caption'),
                TextInput::make('sort_order')->numeric()->default(0),
            ]);
    }
}
