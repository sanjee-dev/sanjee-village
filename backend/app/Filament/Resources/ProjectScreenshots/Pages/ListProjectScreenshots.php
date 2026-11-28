<?php

namespace App\Filament\Resources\ProjectScreenshots\Pages;

use App\Filament\Resources\ProjectScreenshots\ProjectScreenshotResource;
use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ListRecords;

class ListProjectScreenshots extends ListRecords
{
    protected static string $resource = ProjectScreenshotResource::class;

    protected function getHeaderActions(): array
    {
        return [
            CreateAction::make(),
        ];
    }
}
