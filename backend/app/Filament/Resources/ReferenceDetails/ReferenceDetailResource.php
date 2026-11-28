<?php

namespace App\Filament\Resources\ReferenceDetails;

use App\Filament\Resources\ReferenceDetails\Pages\CreateReferenceDetail;
use App\Filament\Resources\ReferenceDetails\Pages\EditReferenceDetail;
use App\Filament\Resources\ReferenceDetails\Pages\ListReferenceDetails;
use App\Filament\Resources\ReferenceDetails\Schemas\ReferenceDetailForm;
use App\Filament\Resources\ReferenceDetails\Tables\ReferenceDetailsTable;
use App\Models\ReferenceDetail;
use BackedEnum;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Table;

class ReferenceDetailResource extends Resource
{
    protected static ?string $model = ReferenceDetail::class;

    protected static ?string $navigationLabel = 'Reference';

    protected static ?string $modelLabel = 'Reference entry';

    protected static ?string $pluralModelLabel = 'Reference entries';

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedRectangleStack;

    public static function form(Schema $schema): Schema
    {
        return ReferenceDetailForm::configure($schema);
    }

    public static function table(Table $table): Table
    {
        return ReferenceDetailsTable::configure($table);
    }

    public static function getPages(): array
    {
        return [
            'index' => ListReferenceDetails::route('/'),
            'create' => CreateReferenceDetail::route('/create'),
            'edit' => EditReferenceDetail::route('/{record}/edit'),
        ];
    }
}
