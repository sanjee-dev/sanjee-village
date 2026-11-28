<?php

namespace App\Filament\Resources\AssetSettings\Schemas;

use Filament\Schemas\Schema;
use Filament\Forms\Components\KeyValue;

class AssetSettingForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                KeyValue::make('village'),
                KeyValue::make('room'),
                KeyValue::make('character'),
                KeyValue::make('audio'),
            ]);
    }
}
