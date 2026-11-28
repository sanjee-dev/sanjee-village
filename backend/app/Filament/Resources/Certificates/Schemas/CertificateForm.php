<?php

namespace App\Filament\Resources\Certificates\Schemas;

use Filament\Schemas\Schema;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;

class CertificateForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('stable_id')->required()->unique(ignoreRecord: true),
                TextInput::make('title')->required(),
                TextInput::make('issuer'),
                TextInput::make('date'),
                TextInput::make('credential_id'),
                TextInput::make('url')->url(),
                Textarea::make('description'),
                TextInput::make('sort_order')->numeric()->default(0),
                Toggle::make('is_published')->default(true),
            ]);
    }
}
