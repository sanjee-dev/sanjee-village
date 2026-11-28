<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('profiles', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('display_name')->nullable();
            $table->string('role')->nullable();
            $table->string('city')->nullable();
            $table->string('country')->nullable();
            $table->text('tagline')->nullable();
            $table->longText('bio')->nullable();
            $table->text('short_bio')->nullable();
            $table->json('interests')->nullable();
            $table->text('direction')->nullable();
            $table->string('profile_image')->nullable();
            $table->string('profile_image_alt')->nullable();
            $table->string('resume')->nullable();
            $table->string('availability')->nullable();
            $table->boolean('is_published')->default(true);
            $table->timestamps();
        });

        Schema::create('social_links', function (Blueprint $table) {
            $table->id();
            $table->string('email')->nullable();
            $table->string('linkedin')->nullable();
            $table->string('github')->nullable();
            $table->string('website')->nullable();
            $table->string('medium')->nullable();
            $table->timestamps();
        });

        Schema::create('education', function (Blueprint $table) {
            $table->id();
            $table->string('stable_id')->unique();
            $table->string('institution');
            $table->string('qualification')->nullable();
            $table->string('field')->nullable();
            $table->string('location')->nullable();
            $table->string('logo')->nullable();
            $table->string('logo_alt')->nullable();
            $table->string('start_date')->nullable();
            $table->string('end_date')->nullable();
            $table->boolean('current')->default(false);
            $table->string('grade')->nullable();
            $table->text('description')->nullable();
            $table->json('knowledge')->nullable();
            $table->json('highlights')->nullable();
            $table->json('media')->nullable();
            $table->integer('sort_order')->default(0);
            $table->boolean('is_published')->default(true);
            $table->timestamps();
        });

        Schema::create('experiences', function (Blueprint $table) {
            $table->id();
            $table->string('stable_id')->unique();
            $table->string('company')->nullable();
            $table->string('company_url')->nullable();
            $table->string('logo')->nullable();
            $table->string('logo_alt')->nullable();
            $table->string('title');
            $table->string('employment_type')->nullable();
            $table->string('location')->nullable();
            $table->string('work_arrangement')->nullable();
            $table->string('start_date')->nullable();
            $table->string('end_date')->nullable();
            $table->boolean('current')->default(false);
            $table->text('description')->nullable();
            $table->json('responsibilities')->nullable();
            $table->json('achievements')->nullable();
            $table->json('technologies')->nullable();
            $table->json('skills')->nullable();
            $table->json('media')->nullable();
            $table->integer('sort_order')->default(0);
            $table->boolean('is_published')->default(true);
            $table->timestamps();
        });

        Schema::create('skills', function (Blueprint $table) {
            $table->id();
            $table->string('stable_id')->unique();
            $table->string('name');
            $table->string('category')->nullable();
            $table->boolean('on_bookshelf')->default(true);
            $table->string('monogram')->nullable();
            $table->string('icon')->nullable();
            $table->string('color')->nullable();
            $table->integer('sort_order')->default(0);
            $table->boolean('is_published')->default(true);
            $table->timestamps();
        });

        Schema::create('services', function (Blueprint $table) {
            $table->id();
            $table->string('stable_id')->unique();
            $table->string('title');
            $table->text('description')->nullable();
            $table->string('icon')->nullable();
            $table->json('skill_ids')->nullable();
            $table->integer('sort_order')->default(0);
            $table->boolean('is_published')->default(true);
            $table->timestamps();
        });

        Schema::create('journeys', function (Blueprint $table) {
            $table->id();
            $table->string('stable_id')->unique();
            $table->string('stage')->nullable();
            $table->string('ref_type')->nullable();
            $table->string('ref_id')->nullable();
            $table->string('title')->nullable();
            $table->string('place')->nullable();
            $table->string('period')->nullable();
            $table->text('description')->nullable();
            $table->decimal('pin_x', 5, 2)->default(50);
            $table->decimal('pin_y', 5, 2)->default(50);
            $table->integer('sort_order')->default(0);
            $table->boolean('is_published')->default(true);
            $table->timestamps();
        });

        Schema::create('projects', function (Blueprint $table) {
            $table->id();
            $table->string('stable_id')->unique();
            $table->string('slug')->unique();
            $table->string('legacy_slug')->nullable();
            $table->string('name');
            $table->string('category')->nullable();
            $table->json('types')->nullable();
            $table->string('status')->nullable();
            $table->string('completed_date')->nullable();
            $table->boolean('featured')->default(false);
            $table->integer('sort_order')->default(0);
            $table->text('summary')->nullable();
            $table->longText('description')->nullable();
            $table->longText('problem')->nullable();
            $table->json('tech_stack')->nullable();
            $table->text('architecture_summary')->nullable();
            $table->json('architecture_layers')->nullable();
            $table->json('features')->nullable();
            $table->json('challenges')->nullable();
            $table->json('learnings')->nullable();
            $table->string('cover_src')->nullable();
            $table->string('cover_alt')->nullable();
            $table->json('links')->nullable();
            $table->boolean('is_published')->default(true);
            $table->timestamps();
        });

        Schema::create('project_screenshots', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->string('src');
            $table->string('alt')->nullable();
            $table->string('caption')->nullable();
            $table->integer('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('achievements', function (Blueprint $table) {
            $table->id();
            $table->string('stable_id')->unique();
            $table->string('title');
            $table->string('place')->nullable();
            $table->string('issuer')->nullable();
            $table->string('date')->nullable();
            $table->text('description')->nullable();
            $table->json('skills')->nullable();
            $table->json('media')->nullable();
            $table->boolean('solo')->default(false);
            $table->string('team_name')->nullable();
            $table->json('members')->nullable();
            $table->string('url')->nullable();
            $table->integer('sort_order')->default(0);
            $table->boolean('is_published')->default(true);
            $table->timestamps();
        });

        Schema::create('certificates', function (Blueprint $table) {
            $table->id();
            $table->string('stable_id')->unique();
            $table->string('title');
            $table->string('issuer')->nullable();
            $table->string('date')->nullable();
            $table->string('credential_id')->nullable();
            $table->string('url')->nullable();
            $table->text('description')->nullable();
            $table->integer('sort_order')->default(0);
            $table->boolean('is_published')->default(true);
            $table->timestamps();
        });

        Schema::create('testimonials', function (Blueprint $table) {
            $table->id();
            $table->string('stable_id')->unique();
            $table->longText('quote');
            $table->string('name');
            $table->string('role')->nullable();
            $table->string('company')->nullable();
            $table->string('url')->nullable();
            $table->boolean('sample')->default(false);
            $table->integer('sort_order')->default(0);
            $table->boolean('is_published')->default(true);
            $table->timestamps();
        });

        Schema::create('notes', function (Blueprint $table) {
            $table->id();
            $table->string('stable_id')->unique();
            $table->string('slug')->unique();
            $table->string('legacy_slug')->nullable();
            $table->string('title');
            $table->text('description')->nullable();
            $table->string('category')->nullable();
            $table->json('tags')->nullable();
            $table->string('cover_src')->nullable();
            $table->string('cover_alt')->nullable();
            $table->string('publish_date')->nullable();
            $table->unsignedInteger('reading_time')->nullable();
            $table->string('status')->default('draft');
            $table->string('external_url')->nullable();
            $table->boolean('sample')->default(false);
            $table->json('content')->nullable();
            $table->integer('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('pages', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('title');
            $table->text('description')->nullable();
            $table->longText('content')->nullable();
            $table->string('navigation_label')->nullable();
            $table->string('seo_title')->nullable();
            $table->text('seo_description')->nullable();
            $table->string('image')->nullable();
            $table->json('enabled_sections')->nullable();
            $table->boolean('is_visible')->default(true);
            $table->integer('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('developer_room_objects', function (Blueprint $table) {
            $table->id();
            $table->string('object_id')->unique();
            $table->string('title');
            $table->text('description')->nullable();
            $table->string('route');
            $table->string('panel');
            $table->boolean('is_visible')->default(true);
            $table->integer('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('contact_settings', function (Blueprint $table) {
            $table->id();
            $table->string('endpoint')->nullable();
            $table->string('method')->default('POST');
            $table->unsignedInteger('min_message_length')->default(20);
            $table->unsignedInteger('max_message_length')->default(2000);
            $table->timestamps();
        });

        Schema::create('contact_messages', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email');
            $table->longText('message');
            $table->timestamps();
        });

        Schema::create('asset_settings', function (Blueprint $table) {
            $table->id();
            $table->json('village')->nullable();
            $table->json('room')->nullable();
            $table->json('character')->nullable();
            $table->json('audio')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        foreach ([
            'asset_settings', 'contact_messages', 'contact_settings',
            'developer_room_objects', 'pages', 'notes', 'testimonials',
            'certificates', 'achievements', 'project_screenshots',
            'projects', 'journeys', 'services', 'skills', 'experiences',
            'education', 'social_links', 'profiles',
        ] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
