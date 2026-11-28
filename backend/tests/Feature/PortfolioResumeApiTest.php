<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PortfolioResumeApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_latest_published_profile_uses_and_downloads_an_existing_resume(): void
    {
        Storage::fake('public');
        $resumePath = 'portfolio/documents/cv.pdf';
        Storage::disk('public')->put($resumePath, '%PDF-1.4 test CV');
        DB::table('profiles')->insert([
            [
                'name' => 'Original profile',
                'display_name' => 'Portfolio owner',
                'resume' => $resumePath,
                'is_published' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Latest profile',
                'display_name' => null,
                'resume' => null,
                'is_published' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);

        $baseUrl = rtrim((string) config('app.url'), '/');
        if ($baseUrl === 'http://localhost') {
            $baseUrl = 'http://127.0.0.1:8000';
        }

        $this->getJson('/api/portfolio')
            ->assertOk()
            ->assertJsonPath('data.profile.name', 'Latest profile')
            ->assertJsonPath('data.profile.resume', $baseUrl . '/api/portfolio/resume');

        $this->get('/api/portfolio/resume')
            ->assertOk()
            ->assertHeaderContains('content-disposition', 'attachment')
            ->assertHeaderContains('content-disposition', 'Portfolio owner - CV.pdf');
    }
}
