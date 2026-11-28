<?php

namespace App\Filament\Resources\DeveloperRoomObjects;

use App\Filament\Resources\DeveloperRoomObjects\Pages\CreateDeveloperRoomObject;
use App\Filament\Resources\DeveloperRoomObjects\Pages\EditDeveloperRoomObject;
use App\Filament\Resources\DeveloperRoomObjects\Pages\ListDeveloperRoomObjects;
use App\Filament\Resources\DeveloperRoomObjects\Schemas\DeveloperRoomObjectForm;
use App\Filament\Resources\DeveloperRoomObjects\Tables\DeveloperRoomObjectsTable;
use App\Models\DeveloperRoomObject;
use BackedEnum;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Table;

class DeveloperRoomObjectResource extends Resource
{
    protected static ?string $model = DeveloperRoomObject::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedRectangleStack;

    public static function form(Schema $schema): Schema
    {
        return DeveloperRoomObjectForm::configure($schema);
    }

    public static function table(Table $table): Table
    {
        return DeveloperRoomObjectsTable::configure($table);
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
            'index' => ListDeveloperRoomObjects::route('/'),
            'create' => CreateDeveloperRoomObject::route('/create'),
            'edit' => EditDeveloperRoomObject::route('/{record}/edit'),
        ];
    }
}
