<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class PortfolioApiController extends Controller
{
    public function index(): JsonResponse
    {
        $profileRow = DB::table('profiles')->where('is_published', true)->orderByDesc('id')->first();
        $resumePath = $profileRow?->resume ?: DB::table('profiles')
            ->where('is_published', true)
            ->whereNotNull('resume')
            ->where('resume', '!=', '')
            ->orderByDesc('id')
            ->value('resume');
        $profile = $profileRow ? [
            'name' => $profileRow->name,
            'displayName' => $profileRow->display_name,
            'role' => $profileRow->role,
            'location' => ['city' => $profileRow->city, 'country' => $profileRow->country],
            'tagline' => $profileRow->tagline,
            'bio' => $profileRow->bio,
            'shortBio' => $profileRow->short_bio,
            'interests' => $this->jsonArray($profileRow->interests),
            'direction' => $profileRow->direction,
            'profileImage' => $this->publicUrl($profileRow->profile_image),
            'profileImageAlt' => $profileRow->profile_image_alt,
            'homeHeroImage' => $this->publicUrl($profileRow->home_hero_image),
            'aboutSectionImage' => $this->publicUrl($profileRow->about_section_image),
            'aboutPageImage' => $this->publicUrl($profileRow->about_page_image),
            'resume' => $resumePath ? $this->backendUrl('/api/portfolio/resume') : null,
            'availability' => $profileRow->availability,
        ] : [];

        $socialRow = DB::table('social_links')->orderByDesc('id')->first();
        $social = $socialRow ? [
            'email' => $socialRow->email,
            'facebook' => $socialRow->facebook,
            'instagram' => $socialRow->instagram,
            'linkedin' => $socialRow->linkedin,
            'github' => $socialRow->github,
            'website' => $socialRow->website,
            'medium' => $socialRow->medium,
        ] : [];

        $education = DB::table('education')->where('is_published', true)->orderBy('sort_order')->get()->map(fn ($row) => [
            'id' => $row->stable_id,
            'institution' => $row->institution,
            'qualification' => $row->qualification,
            'field' => $row->field,
            'location' => $row->location,
            'logo' => $row->logo ? ['src' => $this->publicUrl($row->logo), 'alt' => $row->logo_alt] : null,
            'startDate' => $row->start_date,
            'endDate' => $row->end_date,
            'current' => (bool) $row->current,
            'grade' => $row->grade,
            'description' => $row->description,
            'knowledge' => $this->jsonArray($row->knowledge),
            'highlights' => $this->jsonArray($row->highlights),
            'media' => $this->mediaItems($row->media),
        ]);

        $experience = DB::table('experiences')->where('is_published', true)->orderBy('sort_order')->get()->map(fn ($row) => [
            'id' => $row->stable_id,
            'company' => $row->company,
            'companyUrl' => $row->company_url,
            'logo' => $row->logo ? ['src' => $this->publicUrl($row->logo), 'alt' => $row->logo_alt] : null,
            'title' => $row->title,
            'employmentType' => $row->employment_type,
            'location' => $row->location,
            'workArrangement' => $row->work_arrangement,
            'startDate' => $row->start_date,
            'endDate' => $row->end_date,
            'current' => (bool) $row->current,
            'description' => $row->description,
            'responsibilities' => $this->jsonArray($row->responsibilities),
            'achievements' => $this->jsonArray($row->achievements),
            'technologies' => $this->jsonArray($row->technologies),
            'skills' => $this->jsonArray($row->skills),
            'media' => $this->mediaItems($row->media),
        ]);

        $skills = DB::table('skills')->where('is_published', true)->orderBy('sort_order')->get()->map(fn ($row) => [
            'id' => $row->stable_id,
            'name' => $row->name,
            'category' => $row->category,
            'onBookshelf' => (bool) $row->on_bookshelf,
            'monogram' => $row->monogram,
            'icon' => $this->publicUrl($row->icon),
            'color' => $row->color,
        ]);

        $services = DB::table('services')->where('is_published', true)->orderBy('sort_order')->get()->map(fn ($row) => [
            'id' => $row->stable_id,
            'title' => $row->title,
            'description' => $row->description,
            'icon' => $row->icon,
            'skills' => $this->jsonArray($row->skill_ids),
        ]);

        $journey = DB::table('journeys')->where('is_published', true)->orderBy('sort_order')->get()->map(fn ($row) => [
            'id' => $row->stable_id,
            'stage' => $row->stage,
            'ref' => $row->ref_type ? ['type' => $row->ref_type, 'id' => $row->ref_id] : null,
            'title' => $row->title,
            'place' => $row->place,
            'period' => $row->period,
            'description' => $row->description,
            'pin' => ['x' => (float) $row->pin_x, 'y' => (float) $row->pin_y],
        ]);

        $projects = DB::table('projects')->where('is_published', true)->orderBy('sort_order')->get()->map(function ($row) {
            $screenshots = DB::table('project_screenshots')->where('project_id', $row->id)->orderBy('sort_order')->get()->map(fn ($shot) => [
                'src' => $this->publicUrl($shot->src),
                'alt' => $shot->alt,
                'caption' => $shot->caption,
            ]);
            return [
                'id' => $row->stable_id,
                'slug' => $row->slug,
                'name' => $row->name,
                'category' => $row->category,
                'type' => $this->jsonArray($row->types),
                'status' => $row->status,
                'completedDate' => $row->completed_date,
                'featured' => (bool) $row->featured,
                'order' => $row->sort_order,
                'summary' => $row->summary,
                'description' => $row->description,
                'problem' => $row->problem,
                'techStack' => $this->jsonArray($row->tech_stack),
                'architecture' => [
                    'summary' => $row->architecture_summary,
                    'layers' => $this->jsonArray($row->architecture_layers),
                ],
                'features' => $this->jsonArray($row->features),
                'challenges' => $this->jsonArray($row->challenges),
                'learnings' => $this->jsonArray($row->learnings),
                'cover' => $row->cover_src ? ['src' => $this->publicUrl($row->cover_src), 'alt' => $row->cover_alt] : null,
                'screenshots' => $screenshots,
                'links' => $this->jsonObject($row->links),
            ];
        });

        $notes = DB::table('notes')->where('status', 'published')->orderByDesc('publish_date')->get()->map(fn ($row) => [
            'id' => $row->stable_id,
            'slug' => $row->slug,
            'title' => $row->title,
            'description' => $row->description,
            'category' => $row->category,
            'tags' => $this->jsonArray($row->tags),
            'cover' => $row->cover_src ? ['src' => $this->publicUrl($row->cover_src), 'alt' => $row->cover_alt] : null,
            'publishDate' => $row->publish_date,
            'readingTime' => $row->reading_time,
            'status' => $row->status,
            'externalUrl' => $row->external_url,
            'sample' => (bool) $row->sample,
            'content' => $this->jsonArray($row->content),
        ]);

        $testimonials = DB::table('testimonials')->where('is_published', true)->orderBy('sort_order')->get()->map(fn ($row) => [
            'id' => $row->stable_id,
            'quote' => $row->quote,
            'name' => $row->name,
            'role' => $row->role,
            'company' => $row->company,
            'url' => $row->url,
            'sample' => (bool) $row->sample,
        ]);

        $achievements = DB::table('achievements')->where('is_published', true)->orderBy('sort_order')->get()->map(fn ($row) => [
            'id' => $row->stable_id,
            'title' => $row->title,
            'competition' => $row->title,
            'place' => $row->place,
            'issuer' => $row->issuer,
            'organizer' => $row->issuer,
            'date' => $row->date,
            'description' => $row->description,
            'skills' => $this->jsonArray($row->skills),
            'media' => $this->mediaItems($row->media),
            'solo' => (bool) $row->solo,
            'teamName' => $row->team_name,
            'members' => $this->jsonArray($row->members),
            'url' => $row->url,
        ]);

        $certificates = DB::table('certificates')->where('is_published', true)->orderBy('sort_order')->get()->map(fn ($row) => [
            'id' => $row->stable_id,
            'title' => $row->title,
            'issuer' => $row->issuer,
            'issueDate' => $row->date,
            'credentialId' => $row->credential_id,
            'url' => $row->url,
            'description' => $row->description,
        ]);

        $assetsRow = DB::table('asset_settings')->orderByDesc('id')->first();
        $assets = $assetsRow ? [
            'village' => $this->jsonObject($assetsRow->village),
            'room' => $this->jsonObject($assetsRow->room),
            'character' => $this->jsonObject($assetsRow->character),
            'audio' => $this->jsonObject($assetsRow->audio),
        ] : [];

        $contactRow = DB::table('contact_settings')->orderByDesc('id')->first();
        $siteRow = DB::table('site_settings')->orderByDesc('id')->first();

        $pages = DB::table('pages')->where('is_visible', true)->orderBy('sort_order')->get()->map(fn ($row) => [
            'slug' => $row->slug,
            'title' => $row->title,
            'description' => $row->description,
            'content' => $row->content,
            'navigationLabel' => $row->navigation_label,
            'seoTitle' => $row->seo_title,
            'seoDescription' => $row->seo_description,
            'image' => $this->publicUrl($row->image),
            'enabledSections' => $this->jsonArray($row->enabled_sections),
        ]);

        $roomObjects = DB::table('developer_room_objects')->where('is_visible', true)->orderBy('sort_order')->get()->map(fn ($row) => [
            'id' => $row->object_id,
            'title' => $row->title,
            'description' => $row->description,
            'route' => $row->route,
            'panel' => $row->panel,
        ]);

        $referenceRow = DB::table('reference_details')
            ->where('is_published', true)
            ->orderByDesc('id')
            ->first();
        $reference = $referenceRow ? [
            'fullName' => $referenceRow->full_name,
            'mobileNumber' => $referenceRow->mobile_number,
            'personalEmail' => $referenceRow->personal_email,
            'universityEmail' => $referenceRow->university_email,
            'bedfordshireEmail' => $referenceRow->bedfordshire_email,
            'nationality' => $referenceRow->nationality,
            'degree' => $referenceRow->degree,
            'degreeAwardingUniversity' => $referenceRow->degree_awarding_university,
            'institution' => $referenceRow->institution,
            'company' => $referenceRow->company,
            'jobTitle' => $referenceRow->job_title,
        ] : [];

        return response()->json([
            'data' => [
                'site' => [
                    'title' => $siteRow?->title ?: 'Sanjeev',
                    'siteLabel' => $siteRow?->site_label ?: 'portfolio.dev',
                    'description' => $siteRow?->description ?: ($profile['tagline'] ?? ''),
                    'lang' => $siteRow?->lang ?: 'en',
                ],
                'profile' => $profile,
                'social' => $social,
                'education' => $education,
                'experience' => $experience,
                'skills' => $skills,
                'services' => $services,
                'journey' => $journey,
                'projects' => $projects,
                'notes' => $notes,
                'testimonials' => $testimonials,
                'achievements' => $achievements,
                'certificates' => $certificates,
                'assets' => $assets,
                'features' => [
                    'ctaDuck' => (bool) ($siteRow?->cta_duck ?? true),
                    'mascot' => (bool) ($siteRow?->mascot ?? true),
                ],
                'copy' => [
                    'servicesIntro' => $siteRow?->services_intro ?? '',
                    'toolsIntro' => $siteRow?->tools_intro ?? '',
                ],
                'contactForm' => $contactRow ? [
                    'endpoint' => $contactRow->endpoint,
                    'method' => $contactRow->method,
                    'minMessageLength' => $contactRow->min_message_length,
                    'maxMessageLength' => $contactRow->max_message_length,
                ] : ['endpoint' => '', 'method' => 'POST', 'minMessageLength' => 20, 'maxMessageLength' => 2000],
                'pages' => $pages,
                'roomObjects' => $roomObjects,
                'reference' => $reference,
            ],
        ]);
    }

    public function downloadResume()
    {
        $profileRow = DB::table('profiles')
            ->where('is_published', true)
            ->whereNotNull('resume')
            ->where('resume', '!=', '')
            ->orderByDesc('id')
            ->first();

        abort_unless($profileRow && Storage::disk('public')->exists($profileRow->resume), 404);

        $name = $profileRow->display_name ?: $profileRow->name ?: 'resume';

        return Storage::disk('public')->download($profileRow->resume, "{$name} - CV.pdf");
    }

    public function project(string $slug): JsonResponse
    {
        $payload = $this->index()->getData(true);
        $project = collect($payload['data']['projects'])->first(fn ($item) => $item['slug'] === $slug);
        if (!$project) {
            $alias = DB::table('projects')->where('legacy_slug', $slug)->value('slug');
            $project = $alias ? collect($payload['data']['projects'])->first(fn ($item) => $item['slug'] === $alias) : null;
        }
        return $project ? response()->json(['data' => $project]) : response()->json(['message' => 'Project not found'], 404);
    }

    public function note(string $slug): JsonResponse
    {
        $payload = $this->index()->getData(true);
        $note = collect($payload['data']['notes'])->first(fn ($item) => $item['slug'] === $slug);
        if (!$note) {
            $alias = DB::table('notes')->where('legacy_slug', $slug)->value('slug');
            $note = $alias ? collect($payload['data']['notes'])->first(fn ($item) => $item['slug'] === $alias) : null;
        }
        return $note ? response()->json(['data' => $note]) : response()->json(['message' => 'Note not found'], 404);
    }

    public function contact(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:254'],
            'message' => ['required', 'string', 'min:20', 'max:2000'],
        ]);
        DB::table('contact_messages')->insert([...$validated, 'created_at' => now(), 'updated_at' => now()]);
        return response()->json(['data' => ['status' => 'sent']], 201);
    }

    private function jsonArray(mixed $value): array
    {
        $decoded = json_decode((string) $value, true);
        return is_array($decoded) ? $decoded : [];
    }

    private function jsonObject(mixed $value): array
    {
        $decoded = json_decode((string) $value, true);
        return is_array($decoded) ? $decoded : [];
    }

    private function mediaItems(mixed $value): array
    {
        return array_values(array_map(function ($item) {
            if (is_string($item)) {
                return ['src' => $this->publicUrl($item)];
            }

            if (!is_array($item)) {
                return null;
            }

            foreach (['image', 'src'] as $field) {
                if (!empty($item[$field])) {
                    $item[$field] = $this->publicUrl($item[$field]);
                }
            }

            return $item;
        }, array_filter($this->jsonArray($value), fn ($item) => is_string($item) || is_array($item))));
    }

    private function publicUrl(?string $value): ?string
    {
        if (!$value) return null;
        if (str_starts_with($value, 'http://') || str_starts_with($value, 'https://') || str_starts_with($value, 'assets/')) return $value;
        return $this->backendUrl('/storage/' . ltrim($value, '/'));
    }

    private function backendUrl(string $path): string
    {
        $baseUrl = rtrim((string) config('app.url'), '/');
        if ($baseUrl === 'http://localhost') {
            $baseUrl = 'http://127.0.0.1:8000';
        }
        return $baseUrl . '/' . ltrim($path, '/');
    }
}
