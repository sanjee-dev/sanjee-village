<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class PortfolioSeeder extends Seeder
{
    public function run(): void
    {
        $path = database_path('seeders/portfolio_seed.json');
        if (!is_file($path)) {
            throw new \RuntimeException('Missing portfolio seed snapshot.');
        }

        $json = ltrim((string) file_get_contents($path), "\xEF\xBB\xBF");
        $data = json_decode($json, true, 512, JSON_THROW_ON_ERROR);

        $this->insertMissing('site_settings', [
            'title' => $data['site']['title'] ?? null,
            'site_label' => $data['site']['siteLabel'] ?? null,
            'description' => $data['site']['description'] ?? null,
            'lang' => $data['site']['lang'] ?? 'en',
            'cta_duck' => (bool) ($data['features']['ctaDuck'] ?? true),
            'mascot' => (bool) ($data['features']['mascot'] ?? true),
            'services_intro' => $data['copy']['servicesIntro'] ?? null,
            'tools_intro' => $data['copy']['toolsIntro'] ?? null,
        ]);

        $this->insertMissing('profiles', [
            'name' => $data['profile']['name'] ?? '',
            'display_name' => $data['profile']['displayName'] ?? null,
            'role' => $data['profile']['role'] ?? null,
            'city' => $data['profile']['location']['city'] ?? null,
            'country' => $data['profile']['location']['country'] ?? null,
            'tagline' => $data['profile']['tagline'] ?? null,
            'bio' => $data['profile']['bio'] ?? null,
            'short_bio' => $data['profile']['shortBio'] ?? null,
            'interests' => json_encode($data['profile']['interests'] ?? [], JSON_UNESCAPED_SLASHES),
            'direction' => $data['profile']['direction'] ?? null,
            'profile_image' => $data['profile']['profileImage'] ?? null,
            'profile_image_alt' => $data['profile']['profileImageAlt'] ?? null,
            'resume' => $data['profile']['resume'] ?? null,
            'availability' => $data['profile']['availability'] ?? null,
        ]);

        $this->insertMissing('social_links', [
            'email' => $data['social']['email'] ?? null,
            'facebook' => $data['social']['facebook'] ?? null,
            'instagram' => $data['social']['instagram'] ?? null,
            'linkedin' => $data['social']['linkedin'] ?? null,
            'github' => $data['social']['github'] ?? null,
            'website' => $data['social']['website'] ?? null,
            'medium' => $data['social']['medium'] ?? null,
        ]);

        foreach ($data['education'] ?? [] as $index => $item) {
            $this->insertMissingBy('education', 'stable_id', $item['id'] ?? "education-$index", [
                'stable_id' => $item['id'] ?? "education-$index",
                'institution' => $item['institution'] ?? '',
                'qualification' => $item['qualification'] ?? null,
                'field' => $item['field'] ?? null,
                'location' => $item['location'] ?? null,
                'logo' => $item['logo']['src'] ?? $item['logo'] ?? null,
                'logo_alt' => is_array($item['logo'] ?? null) ? ($item['logo']['alt'] ?? null) : null,
                'start_date' => $item['startDate'] ?? null,
                'end_date' => $item['endDate'] ?? null,
                'current' => (bool) ($item['current'] ?? false),
                'grade' => $item['grade'] ?? null,
                'description' => $item['description'] ?? null,
                'knowledge' => json_encode($item['knowledge'] ?? [], JSON_UNESCAPED_SLASHES),
                'highlights' => json_encode($item['highlights'] ?? [], JSON_UNESCAPED_SLASHES),
                'media' => json_encode($item['media'] ?? [], JSON_UNESCAPED_SLASHES),
                'sort_order' => $index,
            ]);
        }

        foreach ($data['experience'] ?? [] as $index => $item) {
            $this->insertMissingBy('experiences', 'stable_id', $item['id'] ?? "experience-$index", [
                'stable_id' => $item['id'] ?? "experience-$index",
                'company' => $item['company'] ?? $item['organization'] ?? null,
                'company_url' => $item['companyUrl'] ?? null,
                'logo' => $item['logo']['src'] ?? $item['logo'] ?? null,
                'logo_alt' => is_array($item['logo'] ?? null) ? ($item['logo']['alt'] ?? null) : null,
                'title' => $item['title'] ?? '',
                'employment_type' => $item['employmentType'] ?? null,
                'location' => $item['location'] ?? null,
                'work_arrangement' => $item['workArrangement'] ?? $item['locationType'] ?? null,
                'start_date' => $item['startDate'] ?? null,
                'end_date' => $item['endDate'] ?? null,
                'current' => (bool) ($item['current'] ?? $item['present'] ?? false),
                'description' => $item['description'] ?? null,
                'responsibilities' => json_encode($item['responsibilities'] ?? [], JSON_UNESCAPED_SLASHES),
                'achievements' => json_encode($item['achievements'] ?? [], JSON_UNESCAPED_SLASHES),
                'technologies' => json_encode($item['technologies'] ?? [], JSON_UNESCAPED_SLASHES),
                'skills' => json_encode($item['skills'] ?? [], JSON_UNESCAPED_SLASHES),
                'media' => json_encode($item['media'] ?? [], JSON_UNESCAPED_SLASHES),
                'sort_order' => $index,
            ]);
        }

        foreach ($data['skills'] ?? [] as $index => $item) {
            $this->insertMissingBy('skills', 'stable_id', $item['id'], [
                'stable_id' => $item['id'],
                'name' => $item['name'],
                'category' => $item['category'] ?? null,
                'on_bookshelf' => (bool) ($item['onBookshelf'] ?? true),
                'monogram' => $item['monogram'] ?? null,
                'icon' => $item['icon'] ?? null,
                'color' => $item['color'] ?? null,
                'sort_order' => $index,
            ]);
        }

        foreach ($data['services'] ?? [] as $index => $item) {
            $this->insertMissingBy('services', 'stable_id', $item['id'], [
                'stable_id' => $item['id'],
                'title' => $item['title'],
                'description' => $item['description'] ?? null,
                'icon' => $item['icon'] ?? null,
                'skill_ids' => json_encode($item['skills'] ?? [], JSON_UNESCAPED_SLASHES),
                'sort_order' => $index,
            ]);
        }

        foreach ($data['journey'] ?? [] as $index => $item) {
            $ref = $item['ref'] ?? null;
            $this->insertMissingBy('journeys', 'stable_id', $item['id'], [
                'stable_id' => $item['id'],
                'stage' => $item['stage'] ?? null,
                'ref_type' => $ref['type'] ?? null,
                'ref_id' => $ref['id'] ?? null,
                'title' => $item['title'] ?? null,
                'place' => $item['place'] ?? null,
                'period' => $item['period'] ?? null,
                'description' => $item['description'] ?? null,
                'pin_x' => $item['pin']['x'] ?? 50,
                'pin_y' => $item['pin']['y'] ?? 50,
                'sort_order' => $index,
            ]);
        }

        foreach ($data['projects'] ?? [] as $index => $item) {
            $slug = $item['slug'] ?? $item['id'];
            $this->insertMissingBy('projects', 'slug', $slug, [
                'stable_id' => $item['id'] ?? $slug,
                'slug' => $slug,
                'name' => $item['name'],
                'category' => $item['category'] ?? null,
                'types' => json_encode($item['type'] ?? [], JSON_UNESCAPED_SLASHES),
                'status' => $item['status'] ?? null,
                'completed_date' => $item['completedDate'] ?? null,
                'featured' => (bool) ($item['featured'] ?? false),
                'sort_order' => $item['order'] ?? $index,
                'summary' => $item['summary'] ?? null,
                'description' => $item['description'] ?? null,
                'problem' => $item['problem'] ?? null,
                'tech_stack' => json_encode($item['techStack'] ?? [], JSON_UNESCAPED_SLASHES),
                'architecture_summary' => $item['architecture']['summary'] ?? null,
                'architecture_layers' => json_encode($item['architecture']['layers'] ?? [], JSON_UNESCAPED_SLASHES),
                'features' => json_encode($item['features'] ?? [], JSON_UNESCAPED_SLASHES),
                'challenges' => json_encode($item['challenges'] ?? [], JSON_UNESCAPED_SLASHES),
                'learnings' => json_encode($item['learnings'] ?? [], JSON_UNESCAPED_SLASHES),
                'cover_src' => $item['cover']['src'] ?? null,
                'cover_alt' => $item['cover']['alt'] ?? null,
                'links' => json_encode($item['links'] ?? [], JSON_UNESCAPED_SLASHES),
            ]);

            $projectId = DB::table('projects')->where('slug', $slug)->value('id');
            foreach ($item['screenshots'] ?? [] as $shotIndex => $shot) {
                if (!DB::table('project_screenshots')->where('project_id', $projectId)->where('src', $shot['src'] ?? '')->exists()) {
                    DB::table('project_screenshots')->insert([
                        'project_id' => $projectId,
                        'src' => $shot['src'] ?? '',
                        'alt' => $shot['alt'] ?? null,
                        'caption' => $shot['caption'] ?? null,
                        'sort_order' => $shotIndex,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                }
            }
        }

        foreach ($data['achievements'] ?? [] as $index => $item) {
            $this->insertMissingBy('achievements', 'stable_id', $item['id'], [
                'stable_id' => $item['id'],
                'title' => $item['competition'] ?? $item['title'] ?? $item['name'] ?? '',
                'place' => $item['place'] ?? null,
                'issuer' => $item['organizer'] ?? $item['issuer'] ?? null,
                'date' => $item['date'] ?? null,
                'description' => $item['description'] ?? null,
                'skills' => json_encode($item['skills'] ?? [], JSON_UNESCAPED_SLASHES),
                'media' => json_encode($item['media'] ?? [], JSON_UNESCAPED_SLASHES),
                'solo' => (bool) ($item['solo'] ?? false),
                'team_name' => $item['teamName'] ?? null,
                'members' => json_encode($item['members'] ?? [], JSON_UNESCAPED_SLASHES),
                'url' => $item['url'] ?? null,
                'sort_order' => $index,
            ]);
        }

        foreach ($data['certificates'] ?? [] as $index => $item) {
            $this->insertMissingBy('certificates', 'stable_id', $item['id'], [
                'stable_id' => $item['id'],
                'title' => $item['title'],
                'issuer' => $item['issuer'] ?? null,
                'date' => $item['issueDate'] ?? $item['date'] ?? null,
                'credential_id' => $item['credentialId'] ?? null,
                'url' => $item['url'] ?? null,
                'description' => $item['description'] ?? null,
                'sort_order' => $index,
            ]);
        }

        foreach ($data['testimonials'] ?? [] as $index => $item) {
            $this->insertMissingBy('testimonials', 'stable_id', $item['id'], [
                'stable_id' => $item['id'],
                'quote' => $item['quote'],
                'name' => $item['name'],
                'role' => $item['role'] ?? null,
                'company' => $item['company'] ?? null,
                'url' => $item['url'] ?? null,
                'sample' => (bool) ($item['sample'] ?? false),
                'sort_order' => $index,
            ]);
        }

        foreach ($data['notes'] ?? [] as $index => $item) {
            $slug = $item['slug'] ?? $item['id'];
            $this->insertMissingBy('notes', 'slug', $slug, [
                'stable_id' => $item['id'],
                'slug' => $slug,
                'title' => $item['title'],
                'description' => $item['description'] ?? null,
                'category' => $item['category'] ?? null,
                'tags' => json_encode($item['tags'] ?? [], JSON_UNESCAPED_SLASHES),
                'cover_src' => $item['cover']['src'] ?? null,
                'cover_alt' => $item['cover']['alt'] ?? null,
                'publish_date' => $item['publishDate'] ?? null,
                'reading_time' => $item['readingTime'] ?? null,
                'status' => $item['status'] ?? 'draft',
                'external_url' => $item['externalUrl'] ?? null,
                'sample' => (bool) ($item['sample'] ?? false),
                'content' => json_encode($item['content'] ?? [], JSON_UNESCAPED_SLASHES),
                'sort_order' => $index,
            ]);
        }

        $this->insertMissing('contact_settings', [
            'endpoint' => $data['contactForm']['endpoint'] ?? null,
            'method' => $data['contactForm']['method'] ?? 'POST',
            'min_message_length' => $data['contactForm']['minMessageLength'] ?? 20,
            'max_message_length' => $data['contactForm']['maxMessageLength'] ?? 2000,
        ]);

        $this->insertMissing('asset_settings', [
            'village' => json_encode($data['assets']['village'] ?? [], JSON_UNESCAPED_SLASHES),
            'room' => json_encode($data['assets']['room'] ?? [], JSON_UNESCAPED_SLASHES),
            'character' => json_encode($data['assets']['character'] ?? [], JSON_UNESCAPED_SLASHES),
            'audio' => json_encode($data['assets']['audio'] ?? [], JSON_UNESCAPED_SLASHES),
        ]);

        $pages = [
            ['home', 'Home', 'Intro'],
            ['village', 'Village Mode', 'Village'],
            ['room', 'Developer Room', 'Room'],
            ['about', 'About', 'About'],
            ['education', 'Education', 'Education'],
            ['work', 'Work', 'Projects'],
            ['experience', 'Experience', 'Experience'],
            ['achievements', 'Achievements', 'Achievements'],
            ['notes', 'Notes', 'Notes'],
            ['contact', 'Contact', 'Contact'],
            ['basic', 'Basic Mode', 'Basic Mode'],
        ];
        foreach ($pages as $index => [$slug, $title, $label]) {
            if (!DB::table('pages')->where('slug', $slug)->exists()) {
                DB::table('pages')->insert([
                    'slug' => $slug,
                    'title' => $title,
                    'navigation_label' => $label,
                    'is_visible' => true,
                    'sort_order' => $index,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        }

        $roomObjects = [
            ['laptop', 'Experience', 'Laptop — Experience', '#room/laptop', 'experience'],
            ['bookshelf', 'Tools I Use', 'Bookshelf — Tools I use', '#room/bookshelf', 'tools'],
            ['map', 'Journey', 'Map — My journey', '#room/map', 'journey'],
            ['window', 'A Little About Me', 'Window — About me', '#room/window', 'about'],
            ['corkboard', 'What I Do', 'Corkboard — What I do', '#room/corkboard', 'services'],
            ['typewriter', 'Notes on Tech', 'Typewriter — Notes on tech', '#room/typewriter', 'notes'],
            ['shelf', 'Find Me Online', 'Books — Find me online', '#room/shelf', 'social'],
            ['letters', 'Kind Words from Colleagues', 'Letters — Kind words', '#room/letters', 'testimonials'],
            ['phone', 'Get in Touch', 'Phone — Contact', '#room/phone', 'contact'],
        ];
        foreach ($roomObjects as $index => [$id, $title, $description, $route, $panel]) {
            if (!DB::table('developer_room_objects')->where('object_id', $id)->exists()) {
                DB::table('developer_room_objects')->insert([
                    'object_id' => $id,
                    'title' => $title,
                    'description' => $description,
                    'route' => $route,
                    'panel' => $panel,
                    'is_visible' => true,
                    'sort_order' => $index,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        }
    }

    private function insertMissing(string $table, array $values): void
    {
        if (!DB::table($table)->exists()) {
            $values['created_at'] = now();
            $values['updated_at'] = now();
            DB::table($table)->insert($values);
        }
    }

    private function insertMissingBy(string $table, string $column, string $value, array $values): void
    {
        if (!DB::table($table)->where($column, $value)->exists()) {
            $values['created_at'] = now();
            $values['updated_at'] = now();
            DB::table($table)->insert($values);
        }
    }
}
