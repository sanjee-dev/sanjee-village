<?php

namespace App\Filament\Resources\Notes\Schemas;

use Filament\Schemas\Schema;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TagsInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;

class NoteForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('stable_id')->required()->unique(ignoreRecord: true),
                TextInput::make('slug')->required()->unique(ignoreRecord: true),
                TextInput::make('legacy_slug')->label('Previous slug'),
                TextInput::make('title')->required(),
                Textarea::make('description')->rows(3),
                TextInput::make('category'),
                TagsInput::make('tags'),
                FileUpload::make('cover_src')->disk('public')->directory('portfolio/notes')->image(),
                TextInput::make('cover_alt'),
                TextInput::make('publish_date'),
                TextInput::make('reading_time')->numeric(),
                Select::make('status')->options(['published' => 'Published', 'draft' => 'Draft'])->default('draft'),
                TextInput::make('external_url')->url(),
                Toggle::make('sample'),
                Repeater::make('content')->schema([
                    Select::make('type')->options(['p' => 'Paragraph', 'h2' => 'Heading 2', 'h3' => 'Heading 3', 'list' => 'List', 'code' => 'Code', 'quote' => 'Quote', 'image' => 'Image'])->required(),
                    Textarea::make('text'),
                    TagsInput::make('items'),
                    TextInput::make('lang'),
                    Textarea::make('code'),
                    TextInput::make('src'),
                    TextInput::make('alt'),
                    TextInput::make('caption'),
                ])->collapsible(),
                TextInput::make('sort_order')->numeric()->default(0),
            ]);
    }
}
