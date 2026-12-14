<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('projects', function (Blueprint $table) {
            $table->string('groom_title')->nullable();
            $table->string('bride_title')->nullable();
            $table->decimal('guest_multiplier', 4, 2)->default(2.50);
            $table->unsignedTinyInteger('onboarding_step')->default(0);
            $table->timestamp('onboarding_completed_at')->nullable();
        });

        Schema::create('project_events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->string('event_type');
            $table->date('event_date')->nullable();
            $table->string('start_time')->nullable();
            $table->string('end_time')->nullable();
            $table->timestamps();
            $table->unique(['project_id', 'event_type']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('project_events');

        Schema::table('projects', function (Blueprint $table) {
            $table->dropColumn([
                'groom_title',
                'bride_title',
                'guest_multiplier',
                'onboarding_step',
                'onboarding_completed_at',
            ]);
        });
    }
};
