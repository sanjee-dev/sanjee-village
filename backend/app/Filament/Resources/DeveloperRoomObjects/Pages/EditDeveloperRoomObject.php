<?php

namespace App\Filament\Resources\DeveloperRoomObjects\Pages;

use App\Filament\Resources\DeveloperRoomObjects\DeveloperRoomObjectResource;
use Filament\Actions\DeleteAction;
use Filament\Resources\Pages\EditRecord;

class EditDeveloperRoomObject extends EditRecord
{
    protected static string $resource = DeveloperRoomObjectResource::class;

    protected function getHeaderActions(): array
    {
        return [
            DeleteAction::make(),
        ];
    }
}
