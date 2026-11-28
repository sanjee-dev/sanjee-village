<?php

namespace App\Filament\Resources\DeveloperRoomObjects\Pages;

use App\Filament\Resources\DeveloperRoomObjects\DeveloperRoomObjectResource;
use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ListRecords;

class ListDeveloperRoomObjects extends ListRecords
{
    protected static string $resource = DeveloperRoomObjectResource::class;

    protected function getHeaderActions(): array
    {
        return [
            CreateAction::make(),
        ];
    }
}
