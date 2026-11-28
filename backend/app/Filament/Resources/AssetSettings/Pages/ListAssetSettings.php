<?php

namespace App\Filament\Resources\AssetSettings\Pages;

use App\Filament\Resources\AssetSettings\AssetSettingResource;
use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ListRecords;

class ListAssetSettings extends ListRecords
{
    protected static string $resource = AssetSettingResource::class;

    protected function getHeaderActions(): array
    {
        return [
            CreateAction::make(),
        ];
    }
}
