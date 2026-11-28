<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class PortfolioReferenceApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_only_published_professional_reference_fields_are_returned(): void
    {
        DB::table('reference_details')->insert([
            'full_name' => 'Sample Person',
            'university_email' => 'person@example.edu',
            'degree' => 'Computer Science',
            'company' => 'Example Company',
            'job_title' => 'Intern',
            'is_published' => false,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $this->getJson('/api/portfolio')
            ->assertOk()
            ->assertJsonPath('data.reference', []);

        DB::table('reference_details')->update(['is_published' => true]);

        $this->getJson('/api/portfolio')
            ->assertOk()
            ->assertJsonPath('data.reference.fullName', 'Sample Person')
            ->assertJsonPath('data.reference.universityEmail', 'person@example.edu')
            ->assertJsonPath('data.reference.degree', 'Computer Science')
            ->assertJsonPath('data.reference.company', 'Example Company')
            ->assertJsonPath('data.reference.jobTitle', 'Intern')
            ->assertJsonMissingPath('data.reference.bankAccountNumber');
    }
}
