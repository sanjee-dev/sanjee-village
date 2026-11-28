<?php

namespace App\Filament\Resources\ReferenceDetails\Schemas;

use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Schema;

class ReferenceDetailForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('full_name')->label('Full name')->required(),
                TextInput::make('mobile_number')->label('Mobile number')->tel(),
                TextInput::make('personal_email')->label('Personal email')->email(),
                TextInput::make('university_email')->label('University email')->email(),
                TextInput::make('bedfordshire_email')->label('University of Bedfordshire email')->email(),
                TextInput::make('nationality'),
                TextInput::make('degree'),
                TextInput::make('degree_awarding_university'),
                TextInput::make('institution'),
                TextInput::make('company')->label('Company / organization'),
                TextInput::make('job_title'),
                Toggle::make('is_published')
                    ->label('Publish reference page')
                    ->helperText('Published fields appear on the public #reference page.')
                    ->default(false),
            ]);
    }
}
