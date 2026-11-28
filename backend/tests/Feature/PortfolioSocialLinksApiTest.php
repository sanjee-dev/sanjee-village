<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class PortfolioSocialLinksApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_social_links_are_exposed_for_the_public_footer(): void
    {
        DB::table('social_links')->insert([
            'facebook' => 'https://facebook.com/example',
            'instagram' => 'https://instagram.com/example',
            'linkedin' => 'https://linkedin.com/in/example',
            'github' => 'https://github.com/example',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $this->getJson('/api/portfolio')
            ->assertOk()
            ->assertJsonPath('data.social.facebook', 'https://facebook.com/example')
            ->assertJsonPath('data.social.instagram', 'https://instagram.com/example')
            ->assertJsonPath('data.social.linkedin', 'https://linkedin.com/in/example')
            ->assertJsonPath('data.social.github', 'https://github.com/example');
    }
}
