<?php

namespace App\Filament\Resources\ReferenceDetails\Pages;

use App\Filament\Resources\ReferenceDetails\ReferenceDetailResource;
use Filament\Actions\DeleteAction;
use Filament\Resources\Pages\EditRecord;

class EditReferenceDetail extends EditRecord
{
    protected static string $resource = ReferenceDetailResource::class;

    protected function getHeaderActions(): array
    {
        return [
            DeleteAction::make(),
        ];
    }
}
