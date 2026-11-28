<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('social_links', function (Blueprint $table) {
            $table->string('facebook')->nullable();
            $table->string('instagram')->nullable();
        });

        $links = [
            'facebook' => 'https://www.facebook.com/share/1M9GaUWoDy/?mibextid=wwXIfr',
            'instagram' => 'https://www.instagram.com/sanjeeee_?lqvp=MXFtOWl4cHZmejZ0Mg%3D%3D&utm_source=qr',
            'linkedin' => 'https://www.linkedin.com/in/sanjeevvijay?utm_source=share_via&utm_content=profile&utm_medium=member_ios',
            'github' => 'https://github.com/sanjee-dev',
        ];
        $socialLink = DB::table('social_links')->orderByDesc('id')->first();

        if ($socialLink) {
            $updates = [];
            foreach ($links as $field => $url) {
                if (blank($socialLink->{$field})) {
                    $updates[$field] = $url;
                }
            }

            if ($updates) {
                DB::table('social_links')->where('id', $socialLink->id)->update($updates + ['updated_at' => now()]);
            }
        } else {
            DB::table('social_links')->insert($links + [
                'website' => 'https://sanjee.co',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }

    public function down(): void
    {
        Schema::table('social_links', function (Blueprint $table) {
            $table->dropColumn(['facebook', 'instagram']);
        });
    }
};
