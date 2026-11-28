<?php

namespace App\Filament\Resources\Journeys\Schemas;

use Filament\Schemas\Schema;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;

class JourneyForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('stable_id')->required()->unique(ignoreRecord: true),
                Select::make('stage')->options(['school'=>'School','university'=>'University','internship'=>'Internship','current'=>'Now']),
                TextInput::make('ref_type'),
                TextInput::make('ref_id'),
                TextInput::make('title'),
                TextInput::make('place'),
                TextInput::make('period'),
                Textarea::make('description'),
                TextInput::make('pin_x')->numeric(),
                TextInput::make('pin_y')->numeric(),
                TextInput::make('sort_order')->numeric()->default(0),
                Toggle::make('is_published')->default(true),
            ]);
    }
}
