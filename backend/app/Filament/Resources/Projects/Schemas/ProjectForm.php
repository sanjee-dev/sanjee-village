<?php

namespace App\Filament\Resources\Projects\Schemas;

use Filament\Schemas\Schema;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TagsInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;

class ProjectForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('stable_id')->required()->unique(ignoreRecord: true),
                TextInput::make('slug')->required()->unique(ignoreRecord: true),
                TextInput::make('legacy_slug')->label('Previous slug'),
                TextInput::make('name')->required(),
                TextInput::make('category'),
                TagsInput::make('types'),
                Select::make('status')->options(['completed' => 'Completed', 'in-progress' => 'In progress', 'archived' => 'Archived']),
                TextInput::make('completed_date'),
                Toggle::make('featured'),
                TextInput::make('sort_order')->numeric()->default(0),
                Textarea::make('summary')->rows(2),
                Textarea::make('description')->rows(4),
                Textarea::make('problem')->rows(4),
                TagsInput::make('tech_stack'),
                Textarea::make('architecture_summary'),
                Repeater::make('architecture_layers')->schema([
                    TextInput::make('name')->required(),
                    TextInput::make('detail'),
                ])->columns(2),
                TagsInput::make('features'),
                TagsInput::make('challenges'),
                TagsInput::make('learnings'),
                FileUpload::make('cover_src')->disk('public')->directory('portfolio/projects')->image(),
                TextInput::make('cover_alt'),
                TextInput::make('links.github')->url(),
                TextInput::make('links.demo')->url(),
                Toggle::make('is_published')->default(true),
            ]);
    }
}
