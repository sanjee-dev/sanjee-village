<?php

namespace App\Filament\Resources\AssetSettings;

use App\Filament\Resources\AssetSettings\Pages\CreateAssetSetting;
use App\Filament\Resources\AssetSettings\Pages\EditAssetSetting;
use App\Filament\Resources\AssetSettings\Pages\ListAssetSettings;
use App\Filament\Resources\AssetSettings\Schemas\AssetSettingForm;
use App\Filament\Resources\AssetSettings\Tables\AssetSettingsTable;
use App\Models\AssetSetting;
use BackedEnum;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Table;

class AssetSettingResource extends Resource
{
    protected static ?string $model = AssetSetting::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedRectangleStack;

    public static function form(Schema $schema): Schema
    {
        return AssetSettingForm::configure($schema);
    }

    public static function table(Table $table): Table
    {
        return AssetSettingsTable::configure($table);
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
            'index' => ListAssetSettings::route('/'),
            'create' => CreateAssetSetting::route('/create'),
            'edit' => EditAssetSetting::route('/{record}/edit'),
        ];
    }
}
