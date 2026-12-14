<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            if (! Schema::hasColumn('users', 'role')) {
                $table->enum('role', ['admin', 'user', 'partner_b2b'])->default('user')->after('email');
            }
            if (! Schema::hasColumn('users', 'plan_type')) {
                $table->enum('plan_type', ['free', 'complete_event', 'partner_monthly'])->default('free')->after('role');
            }
        });

        Schema::create('cultural_presets', function (Blueprint $table) {
            $table->id();
            $table->string('name'); // Contoh: Bugis-Makassar, Modern / Nasional, Hybrid
            $table->string('slug')->unique();
            $table->string('dowry_term')->nullable(); // Contoh: Dui Menre & Sompa
            $table->decimal('guest_multiplier', 4, 2)->default(2.50);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('recipes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('cultural_preset_id')->constrained()->cascadeOnDelete();
            $table->string('name'); // Contoh: Toppalada Daging Sapi, Nasu Likku Ayam
            $table->enum('category', ['staple', 'main_meat', 'main_poultry', 'side_dish', 'traditional_cake', 'beverage']);
            $table->enum('cooking_mode', ['self_cook', 'catering'])->default('self_cook');
            $table->unsignedInteger('base_portions')->default(100);
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        Schema::create('recipe_ingredients', function (Blueprint $table) {
            $table->id();
            $table->foreignId('recipe_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->decimal('quantity_per_base', 10, 2);
            $table->string('unit'); // kg, ekor, butir, ikat, liter, dus, bungkus
            $table->enum('shopping_phase', ['dry_h_minus_2', 'fresh_h_minus_1']);
            $table->unsignedBigInteger('estimated_unit_price')->default(0);
            $table->timestamps();
        });

        Schema::create('ritual_templates', function (Blueprint $table) {
            $table->id();
            $table->foreignId('cultural_preset_id')->constrained()->cascadeOnDelete();
            $table->enum('event_mode', ['combined_one_day', 'separate_days'])->default('combined_one_day');
            $table->unsignedInteger('sequence_order')->default(1);
            $table->string('title');
            $table->string('default_time_range');
            $table->text('description')->nullable();
            $table->longText('mc_script_template')->nullable();
            $table->timestamps();
        });

        Schema::create('projects', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('cultural_preset_id')->constrained();
            $table->enum('concept_type', ['adat', 'modern', 'hybrid'])->default('adat');
            $table->enum('catering_mode', ['self_cook', 'catering'])->default('self_cook');
            $table->string('slug')->unique();

            // Data Mempelai & Keluarga (Single Source of Truth)
            $table->string('groom_full_name');
            $table->string('groom_nickname');
            $table->string('groom_parents');
            $table->string('bride_full_name');
            $table->string('bride_nickname');
            $table->string('bride_parents');
            $table->text('co_hosts')->nullable(); // Daftar Turut Mengundang

            // Parameter Tamu & Lokasi
            $table->unsignedInteger('invitation_count')->default(100);
            $table->unsignedInteger('estimated_portions')->default(250);
            $table->date('event_date')->nullable();
            $table->string('akad_time')->default('09.00 WITA - Selesai');
            $table->string('resepsi_time')->default('11.00 WITA - Selesai');
            $table->string('venue_name')->nullable();
            $table->text('venue_address')->nullable();
            $table->string('maps_url')->nullable();

            // Pengaturan Undangan & Status Pembayaran
            $table->string('invitation_theme')->default('bugis-maroon-gold');
            $table->boolean('is_paid')->default(false);
            $table->timestamps();
        });

        Schema::create('project_budget_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->string('category'); // Dapur, Tenda & Dekorasi, MUA & Busana, Adat/Dui Menre, KUA, dll.
            $table->string('item_name');
            $table->unsignedBigInteger('estimated_amount')->default(0);
            $table->unsignedBigInteger('actual_amount')->default(0);
            $table->boolean('is_paid')->default(false);
            $table->timestamps();
        });

        Schema::create('project_rundowns', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->unsignedInteger('sequence_order')->default(1);
            $table->string('time_range');
            $table->string('title');
            $table->text('description')->nullable();
            $table->string('person_in_charge')->nullable();
            $table->longText('mc_script')->nullable();
            $table->timestamps();
        });

        Schema::create('project_guests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('phone')->nullable();
            $table->enum('rsvp_status', ['pending', 'attending', 'declined'])->default('pending');
            $table->unsignedInteger('pax_count')->default(2);
            $table->unsignedBigInteger('gift_amount')->default(0); // Catatan Passolo / Amplop
            $table->string('gift_notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('project_guests');
        Schema::dropIfExists('project_rundowns');
        Schema::dropIfExists('project_budget_items');
        Schema::dropIfExists('projects');
        Schema::dropIfExists('ritual_templates');
        Schema::dropIfExists('recipe_ingredients');
        Schema::dropIfExists('recipes');
        Schema::dropIfExists('cultural_presets');
    }
};
