<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('site_settings', function (Blueprint $table) {
            $table->id();
            $table->string('title')->nullable();
            $table->string('site_label')->nullable();
            $table->text('description')->nullable();
            $table->string('lang')->default('en');
            $table->boolean('cta_duck')->default(true);
            $table->boolean('mascot')->default(true);
            $table->text('services_intro')->nullable();
            $table->text('tools_intro')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('site_settings');
    }
};
