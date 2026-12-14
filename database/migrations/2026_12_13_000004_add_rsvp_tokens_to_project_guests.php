<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('project_guests', function (Blueprint $table) {
            $table->string('rsvp_token', 64)->nullable()->unique();
        });

        DB::table('project_guests')
            ->whereNull('rsvp_token')
            ->orderBy('id')
            ->chunkById(100, function ($guests): void {
                foreach ($guests as $guest) {
                    DB::table('project_guests')
                        ->where('id', $guest->id)
                        ->update(['rsvp_token' => Str::random(64)]);
                }
            });
    }

    public function down(): void
    {
        Schema::table('project_guests', function (Blueprint $table) {
            $table->dropUnique(['rsvp_token']);
            $table->dropColumn('rsvp_token');
        });
    }
};
