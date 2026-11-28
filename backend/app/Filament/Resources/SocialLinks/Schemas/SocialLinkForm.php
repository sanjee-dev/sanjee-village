<?php

namespace App\Filament\Resources\SocialLinks\Schemas;

use Filament\Schemas\Schema;
use Filament\Forms\Components\TextInput;

class SocialLinkForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('email')->email(),
                TextInput::make('facebook')->url(),
                TextInput::make('instagram')->url(),
                TextInput::make('linkedin')->url(),
                TextInput::make('github')->url(),
                TextInput::make('website')->url(),
                TextInput::make('medium')->url(),
            ]);
    }
}
