<?php

namespace App\Filament\Resources\ContactSettings\Schemas;

use Filament\Schemas\Schema;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;

class ContactSettingForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('endpoint')->url(),
                Select::make('method')->options(['POST'=>'POST']),
                TextInput::make('min_message_length')->numeric()->required(),
                TextInput::make('max_message_length')->numeric()->required(),
            ]);
    }
}
