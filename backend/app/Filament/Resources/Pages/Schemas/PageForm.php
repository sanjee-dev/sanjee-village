<?php

namespace App\Filament\Resources\Pages\Schemas;

use Filament\Schemas\Schema;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\TagsInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;

class PageForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('slug')->required()->unique(ignoreRecord: true),
                TextInput::make('title')->required(),
                Textarea::make('description')->rows(3),
                Textarea::make('content')->rows(8),
                TextInput::make('navigation_label'),
                TextInput::make('seo_title'),
                Textarea::make('seo_description'),
                FileUpload::make('image')->disk('public')->directory('portfolio/pages')->image(),
                TagsInput::make('enabled_sections'),
                Toggle::make('is_visible')->default(true),
                TextInput::make('sort_order')->numeric()->default(0),
            ]);
    }
}
