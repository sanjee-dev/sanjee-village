<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reference_details', function (Blueprint $table) {
            $table->id();
            $table->string('full_name')->nullable();
            $table->string('mobile_number')->nullable();
            $table->string('personal_email')->nullable();
            $table->string('university_email')->nullable();
            $table->string('bedfordshire_email')->nullable();
            $table->string('nationality')->nullable();
            $table->string('degree')->nullable();
            $table->string('degree_awarding_university')->nullable();
            $table->string('institution')->nullable();
            $table->string('company')->nullable();
            $table->string('job_title')->nullable();
            $table->boolean('is_published')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reference_details');
    }
};
