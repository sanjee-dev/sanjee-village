<?php

namespace App\Filament\Resources\AssetSettings\Pages;

use App\Filament\Resources\AssetSettings\AssetSettingResource;
use Filament\Actions\DeleteAction;
use Filament\Resources\Pages\EditRecord;

class EditAssetSetting extends EditRecord
{
    protected static string $resource = AssetSettingResource::class;

    protected function getHeaderActions(): array
    {
        return [
            DeleteAction::make(),
        ];
    }
}
