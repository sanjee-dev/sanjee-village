<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('profiles', function (Blueprint $table) {
            $table->string('home_hero_image')->nullable();
            $table->string('about_section_image')->nullable();
            $table->string('about_page_image')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('profiles', function (Blueprint $table) {
            $table->dropColumn(['home_hero_image', 'about_section_image', 'about_page_image']);
        });
    }
};
