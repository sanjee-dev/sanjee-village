<?php

namespace App\Filament\Resources\DeveloperRoomObjects\Schemas;

use Filament\Schemas\Schema;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;

class DeveloperRoomObjectForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('object_id')->required()->unique(ignoreRecord: true),
                TextInput::make('title')->required(),
                Textarea::make('description'),
                TextInput::make('route')->required(),
                Select::make('panel')->required()->options([
                    'experience' => 'Experience',
                    'tools' => 'Tools',
                    'journey' => 'Journey',
                    'about' => 'About',
                    'services' => 'Services',
                    'notes' => 'Notes',
                    'social' => 'Social links',
                    'testimonials' => 'Testimonials',
                    'contact' => 'Contact',
                ]),
                Toggle::make('is_visible')->default(true),
                TextInput::make('sort_order')->numeric()->default(0),
            ]);
    }
}
