<?php

namespace App\Filament\Resources\ProjectScreenshots;

use App\Filament\Resources\ProjectScreenshots\Pages\CreateProjectScreenshot;
use App\Filament\Resources\ProjectScreenshots\Pages\EditProjectScreenshot;
use App\Filament\Resources\ProjectScreenshots\Pages\ListProjectScreenshots;
use App\Filament\Resources\ProjectScreenshots\Schemas\ProjectScreenshotForm;
use App\Filament\Resources\ProjectScreenshots\Tables\ProjectScreenshotsTable;
use App\Models\ProjectScreenshot;
use BackedEnum;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Table;

class ProjectScreenshotResource extends Resource
{
    protected static ?string $model = ProjectScreenshot::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedRectangleStack;

    public static function form(Schema $schema): Schema
    {
        return ProjectScreenshotForm::configure($schema);
    }

    public static function table(Table $table): Table
    {
        return ProjectScreenshotsTable::configure($table);
    }

    public static function getRelations(): array
    {
        return [
            //
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => ListProjectScreenshots::route('/'),
            'create' => CreateProjectScreenshot::route('/create'),
            'edit' => EditProjectScreenshot::route('/{record}/edit'),
        ];
    }
}
