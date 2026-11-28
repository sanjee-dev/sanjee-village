<?php

namespace App\Filament\Resources\ProjectScreenshots\Pages;

use App\Filament\Resources\ProjectScreenshots\ProjectScreenshotResource;
use Filament\Actions\DeleteAction;
use Filament\Resources\Pages\EditRecord;

class EditProjectScreenshot extends EditRecord
{
    protected static string $resource = ProjectScreenshotResource::class;

    protected function getHeaderActions(): array
    {
        return [
            DeleteAction::make(),
        ];
    }
}
