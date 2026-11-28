<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class PortfolioMediaApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_uploaded_experience_media_paths_are_returned_as_backend_urls(): void
    {
        DB::table('experiences')->insert([
            'stable_id' => 'sample-experience',
            'title' => 'Sample role',
            'media' => json_encode([
                ['title' => 'Certificate', 'image' => 'portfolio/experience/certificate.jpg'],
                ['title' => 'Existing static image', 'image' => 'assets/images/experience.jpg'],
            ]),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $this->getJson('/api/portfolio')
            ->assertOk()
            ->assertJsonPath('data.experience.0.media.0.image', 'http://127.0.0.1:8000/storage/portfolio/experience/certificate.jpg')
            ->assertJsonPath('data.experience.0.media.1.image', 'assets/images/experience.jpg');
    }
}
