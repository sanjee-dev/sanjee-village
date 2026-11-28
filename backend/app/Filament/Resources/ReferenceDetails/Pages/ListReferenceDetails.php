<?php

namespace App\Filament\Resources\ReferenceDetails\Pages;

use App\Filament\Resources\ReferenceDetails\ReferenceDetailResource;
use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ListRecords;

class ListReferenceDetails extends ListRecords
{
    protected static string $resource = ReferenceDetailResource::class;

    protected function getHeaderActions(): array
    {
        return [
            CreateAction::make(),
        ];
    }
}
