# Implementasi Kode Inti Backend — RancangNikah (Laravel + Inertia React + Filament + Browsershot)

Dokumen ini berisi kode lengkap yang siap dipasang pada proyek Laravel Anda:

1. **Database Migration** (Struktur multi-adat modular).
2. **Database Seeder** (Data awal resep masakan & prosesi adat Bugis-Makassar serta Modern).
3. **`PortionCalculatorService` & Controller Inertia** (Mesin kalkulator belanja dapur H-2/H-1 & katering).
4. **`InvitationPdfService` & Blade Print View 2-Up A4** (Generator undangan cetak siap _print_ dengan _crop marks_ & QR Code SVG).

---

## 1. Prasyarat Paket Composer

Pastikan paket berikut sudah terpasang di proyek Laravel (Starter Kit Inertia React + Filament):

```bash
composer require spatie/laravel-browsershot simplesoftwareio/simple-qrcode
```

---

## 2. Database Migration

Buat file migrasi baru: `database/migrations/2026_01_01_000001_create_rancang_nikah_tables.php`

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Penambahan kolom role & paket pada tabel users
        Schema::table('users', function (Blueprint $table) {
            $table->enum('role', ['admin', 'user', 'partner_b2b'])->default('user')->after('email');
            $table->enum('plan_type', ['free', 'complete_event', 'partner_monthly'])->default('free')->after('role');
        });

        // 1. Preset Budaya / Konsep (Bugis-Makassar, Modern, Hybrid, dll)
        Schema::create('cultural_presets', function (Blueprint $table) {
            $table->id();
            $table->string('name'); // Contoh: Adat Bugis-Makassar, Modern / Nasional
            $table->string('slug')->unique();
            $table->string('dowry_term')->default('Mahar & Seserahan'); // Contoh: Dui Menre & Sompa
            $table->string('gift_term')->default('Amplop / Kado'); // Contoh: Passolo
            $table->decimal('guest_multiplier', 4, 2)->default(2.50);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // 2. Master Menu / Resep per Budaya
        Schema::create('recipes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('cultural_preset_id')->constrained()->cascadeOnDelete();
            $table->string('name'); // Contoh: Toppalada Daging Sapi, Nasu Likku Ayam
            $table->enum('category', ['staple', 'main_meat', 'main_poultry', 'side_dish', 'traditional_cake', 'beverage']);
            $table->enum('cooking_mode', ['self_cook', 'catering'])->default('self_cook');
            $table->integer('base_portions')->default(100);
            $table->integer('catering_price_per_portion')->default(0); // Jika mode catering
            $table->timestamps();
        });

        // 3. Komposisi Bahan Baku per 100 Porsi (Untuk Mode Masak Sendiri / Saro)
        Schema::create('recipe_ingredients', function (Blueprint $table) {
            $table->id();
            $table->foreignId('recipe_id')->constrained()->cascadeOnDelete();
            $table->string('name'); // Contoh: Daging Sapi Has Dalam, Lengkuas Muda
            $table->decimal('quantity_per_base', 8, 2); // Takaran per base_portions (100 porsi)
            $table->string('unit'); // kg, ekor, butir, ikat, liter, dus, bungkus
            $table->enum('shopping_phase', ['dry_h_minus_2', 'fresh_h_minus_1'])->default('fresh_h_minus_1');
            $table->integer('estimated_unit_price')->default(0); // Harga pasar lokal per satuan
            $table->timestamps();
        });

        // 4. Template Prosesi & Naskah MC
        Schema::create('ritual_templates', function (Blueprint $table) {
            $table->id();
            $table->foreignId('cultural_preset_id')->constrained()->cascadeOnDelete();
            $table->enum('event_mode', ['combined_one_day', 'separate_days'])->default('combined_one_day');
            $table->integer('sequence_order')->default(1);
            $table->string('title'); // Contoh: Penyambutan Rombongan (Mappenre Botting)
            $table->string('default_time_range'); // Contoh: 08.15 - 08.45
            $table->text('description')->nullable();
            $table->longText('mc_script_template')->nullable();
            $table->timestamps();
        });

        // 5. Proyek Pernikahan Pengguna (Single Source of Truth)
        Schema::create('projects', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('cultural_preset_id')->constrained();
            $table->enum('concept_type', ['adat', 'modern', 'hybrid'])->default('adat');
            $table->enum('catering_mode', ['self_cook', 'catering'])->default('self_cook');
            $table->string('slug')->unique();

            // Data Mempelai Pria
            $table->string('groom_full_name');
            $table->string('groom_nickname');
            $table->string('groom_parents');

            // Data Mempelai Wanita
            $table->string('bride_full_name');
            $table->string('bride_nickname');
            $table->string('bride_parents');

            // Keluarga & Tamu
            $table->json('co_hosts')->nullable(); // Daftar "Turut Mengundang"
            $table->integer('invitation_count')->default(100);
            $table->integer('estimated_portions')->default(250);

            // Jadwal & Lokasi Utama
            $table->date('event_date');
            $table->string('akad_time')->default('09.00 WITA');
            $table->string('reception_time')->default('11.00 WITA - Selesai');
            $table->string('venue_name');
            $table->text('venue_address');
            $table->string('maps_url')->nullable();
            $table->string('template_code')->default('bugis-maroon-gold');

            $table->boolean('is_paid')->default(false);
            $table->timestamps();
        });

        // 6. Rincian Anggaran & Pengeluaran Proyek
        Schema::create('project_budget_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->string('category'); // Konsumsi, Tenda & Dekor, MUA, Adat, Dokumentasi
            $table->string('item_name');
            $table->bigInteger('estimated_cost')->default(0);
            $table->bigInteger('actual_cost')->default(0);
            $table->enum('status', ['planned', 'dp_paid', 'settled'])->default('planned');
            $table->timestamps();
        });

        // 7. Rundown Aktif Proyek
        Schema::create('project_rundowns', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->integer('sequence_order')->default(1);
            $table->string('time_slot');
            $table->string('activity_title');
            $table->text('pic_names')->nullable(); // Daftar keluarga / petugas adat
            $table->longText('mc_script_text')->nullable();
            $table->timestamps();
        });

        // 8. RSVP & Buku Tamu / Passolo
        Schema::create('project_guests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->string('guest_name');
            $table->string('phone')->nullable();
            $table->enum('rsvp_status', ['pending', 'attending', 'declined'])->default('pending');
            $table->integer('pax_count')->default(2);
            $table->enum('gift_type', ['none', 'cash', 'item'])->default('none');
            $table->bigInteger('gift_amount')->default(0);
            $table->string('gift_note')->nullable();
            $table->text('wishes')->nullable();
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

        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['role', 'plan_type']);
        });
    }
};
```

---

## 3. Database Seeder (Data Akurat Bugis-Makassar & Modern)

Buat file `database/seeders/RancangNikahSeeder.php` dan panggil dari `DatabaseSeeder.php`.

```php
<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class RancangNikahSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Preset Adat Bugis-Makassar
        $bugisId = DB::table('cultural_presets')->insertGetId([
            'name' => 'Adat Bugis-Makassar',
            'slug' => 'bugis-makassar',
            'dowry_term' => 'Dui Menre & Sompa',
            'gift_term' => 'Passolo',
            'guest_multiplier' => 2.50,
            'is_active' => true,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // 2. Preset Modern / Nasional
        $modernId = DB::table('cultural_presets')->insertGetId([
            'name' => 'Modern / Nasional',
            'slug' => 'modern-nasional',
            'dowry_term' => 'Mahar & Seserahan',
            'gift_term' => 'Amplop / Kado',
            'guest_multiplier' => 2.00,
            'is_active' => true,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // 3. Resep Masakan Bugis (Basis per 100 Porsi)
        $toppaladaId = DB::table('recipes')->insertGetId([
            'cultural_preset_id' => $bugisId,
            'name' => 'Toppalada Daging Sapi',
            'category' => 'main_meat',
            'cooking_mode' => 'self_cook',
            'base_portions' => 100,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        DB::table('recipe_ingredients')->insert([
            ['recipe_id' => $toppaladaId, 'name' => 'Daging Sapi Has Dalam / Paha', 'quantity_per_base' => 6.00, 'unit' => 'kg', 'shopping_phase' => 'fresh_h_minus_1', 'estimated_unit_price' => 140000],
            ['recipe_id' => $toppaladaId, 'name' => 'Kelapa Parut (Santan)', 'quantity_per_base' => 5.00, 'unit' => 'butir', 'shopping_phase' => 'fresh_h_minus_1', 'estimated_unit_price' => 10000],
            ['recipe_id' => $toppaladaId, 'name' => 'Bawang Merah & Putih Kupas', 'quantity_per_base' => 1.50, 'unit' => 'kg', 'shopping_phase' => 'fresh_h_minus_1', 'estimated_unit_price' => 45000],
            ['recipe_id' => $toppaladaId, 'name' => 'Cabai Merah Besar & Keriting', 'quantity_per_base' => 1.00, 'unit' => 'kg', 'shopping_phase' => 'fresh_h_minus_1', 'estimated_unit_price' => 50000],
            ['recipe_id' => $toppaladaId, 'name' => 'Rempah Kering (Ketumbar, Kemiri, Merica, Gula Merah)', 'quantity_per_base' => 1.00, 'unit' => 'paket', 'shopping_phase' => 'dry_h_minus_2', 'estimated_unit_price' => 45000],
        ]);

        $nasuLikkuId = DB::table('recipes')->insertGetId([
            'cultural_preset_id' => $bugisId,
            'name' => 'Nasu Likku (Ayam Masak Lengkuas)',
            'category' => 'main_poultry',
            'cooking_mode' => 'self_cook',
            'base_portions' => 100,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        DB::table('recipe_ingredients')->insert([
            ['recipe_id' => $nasuLikkuId, 'name' => 'Ayam Potong / Kampung (Potong 12)', 'quantity_per_base' => 8.50, 'unit' => 'ekor', 'shopping_phase' => 'fresh_h_minus_1', 'estimated_unit_price' => 60000],
            ['recipe_id' => $nasuLikkuId, 'name' => 'Lengkuas Muda Parut', 'quantity_per_base' => 2.00, 'unit' => 'kg', 'shopping_phase' => 'fresh_h_minus_1', 'estimated_unit_price' => 20000],
            ['recipe_id' => $nasuLikkuId, 'name' => 'Sereh, Kunyit & Daun Jeruk', 'quantity_per_base' => 1.00, 'unit' => 'ikat', 'shopping_phase' => 'fresh_h_minus_1', 'estimated_unit_price' => 15000],
            ['recipe_id' => $nasuLikkuId, 'name' => 'Minyak Goreng Kemasan', 'quantity_per_base' => 4.00, 'unit' => 'liter', 'shopping_phase' => 'dry_h_minus_2', 'estimated_unit_price' => 18000],
        ]);

        $berasId = DB::table('recipes')->insertGetId([
            'cultural_preset_id' => $bugisId,
            'name' => 'Nasi Putih, Kerupuk & Air Mineral',
            'category' => 'staple',
            'cooking_mode' => 'self_cook',
            'base_portions' => 100,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        DB::table('recipe_ingredients')->insert([
            ['recipe_id' => $berasId, 'name' => 'Beras Putih Kualitas Baik', 'quantity_per_base' => 13.00, 'unit' => 'kg', 'shopping_phase' => 'dry_h_minus_2', 'estimated_unit_price' => 14500],
            ['recipe_id' => $berasId, 'name' => 'Kerupuk Udang Mentah', 'quantity_per_base' => 1.75, 'unit' => 'kg', 'shopping_phase' => 'dry_h_minus_2', 'estimated_unit_price' => 30000],
            ['recipe_id' => $berasId, 'name' => 'Air Mineral Gelas (Isi 48)', 'quantity_per_base' => 4.00, 'unit' => 'dus', 'shopping_phase' => 'dry_h_minus_2', 'estimated_unit_price' => 22000],
        ]);

        // 4. Template Rundown & MC Adat Bugis (Acara Tunggal di Rumah Wanita)
        DB::table('ritual_templates')->insert([
            [
                'cultural_preset_id' => $bugisId,
                'event_mode' => 'combined_one_day',
                'sequence_order' => 1,
                'title' => 'Kedatangan & Penyambutan Rombongan Pria (Mappenre Botting)',
                'default_time_range' => '08.15 - 08.45 WITA',
                'description' => 'Penyambutan rombongan mempelai pria di gerbang rumah mempelai wanita dengan tabur benno dan penyerahan seserahan (erang-erang).',
                'mc_script_template' => 'Assalamualaikum Warahmatullahi Wabarakatuh. Selamat datang kami ucapkan kepada rombongan besar keluarga mempelai pria, keluarga Bapak/Ibu {{groom_parents}}, yang mengantarkan ananda {{groom_full_name}} di kediaman keluarga Bapak/Ibu {{bride_parents}}.',
            ],
            [
                'cultural_preset_id' => $bugisId,
                'event_mode' => 'combined_one_day',
                'sequence_order' => 2,
                'title' => 'Prosesi Akad Nikah & Penyerahan Sompa (Mahar)',
                'default_time_range' => '09.00 - 10.00 WITA',
                'description' => 'Pembacaan ayat suci, khutbah nikah, ijab kabul bersama penghulu KUA, dan penyerahan mahar.',
                'mc_script_template' => 'Hadirin yang berbahagia, tibalah kita pada momen paling sakral, prosesi Ijab Kabul pernikahan antara ananda {{groom_full_name}} dengan ananda {{bride_full_name}}.',
            ],
            [
                'cultural_preset_id' => $bugisId,
                'event_mode' => 'combined_one_day',
                'sequence_order' => 3,
                'title' => 'Prosesi Mappasikarawa & Sungkeman',
                'default_time_range' => '10.00 - 10.30 WITA',
                'description' => 'Sentuhan pertama dipandu Indo Botting dilanjutkan sungkeman kepada kedua pasang orang tua.',
                'mc_script_template' => 'Selanjutnya, dipandu oleh Indo Botting, kedua mempelai akan melaksanakan prosesi adat Mappasikarawa sebagai simbol doa keberkahan dan keharmonisan rumah tangga.',
            ],
            [
                'cultural_preset_id' => $bugisId,
                'event_mode' => 'combined_one_day',
                'sequence_order' => 4,
                'title' => 'Resepsi & Jamuan Makan Siang',
                'default_time_range' => '10.45 - 13.30 WITA',
                'description' => 'Pengantin naik ke pelaminan, ramah tamah tamu undangan, dan jamuan hidangan prasmanan.',
                'mc_script_template' => 'Kami persilakan kepada seluruh tamu undangan untuk memberikan doa restu di pelaminan serta menikmati hidangan jamuan yang telah disediakan oleh keluarga.',
            ],
            [
                'cultural_preset_id' => $bugisId,
                'event_mode' => 'combined_one_day',
                'sequence_order' => 5,
                'title' => 'Prosesi Mapparola Simbolis & Pemberian Passio',
                'default_time_range' => '13.30 - 14.15 WITA',
                'description' => 'Penerimaan resmi mempelai wanita oleh keluarga besar pria dan penyematan passio di pelaminan.',
                'mc_script_template' => 'Sebagai penutup rangkaian acara hari ini, akan dilaksanakan prosesi Mapparola simbolis dan pemberian Passio dari keluarga besar {{groom_parents}} kepada menantu tercinta, ananda {{bride_full_name}}.',
            ],
        ]);
    }
}
```

---

## 4. `PortionCalculatorService` & Controller Inertia

Buat service `app/Services/PortionCalculatorService.php` untuk menghitung takaran bahan baku dapur maupun rasio katering modern secara otomatis.

```php
<?php

namespace App\Services;

use App\Models\Recipe;

class PortionCalculatorService
{
    /**
     * Menghitung kebutuhan bahan baku masak sendiri & pembagian katering.
     */
    public function calculate(int $invitationCount, float $multiplier, string $mode, array $selectedRecipeIds): array
    {
        $targetPortions = (int) ceil($invitationCount * $multiplier);

        if ($mode === 'catering') {
            return $this->calculateCateringMode($targetPortions, $selectedRecipeIds);
        }

        return $this->calculateSelfCookMode($targetPortions, $selectedRecipeIds);
    }

    private function calculateSelfCookMode(int $targetPortions, array $selectedRecipeIds): array
    {
        $recipes = Recipe::with('ingredients')
            ->whereIn('id', $selectedRecipeIds)
            ->get();

        $dryH2 = [];
        $freshH1 = [];
        $totalEstimatedCost = 0;

        foreach ($recipes as $recipe) {
            $scaleFactor = $targetPortions / max(1, $recipe->base_portions);

            foreach ($recipe->ingredients as $ingredient) {
                $rawQty = $ingredient->quantity_per_base * $scaleFactor;
                // Pembulatan praktis ke atas (kelipatan 0.5 untuk kg/liter, bulat penuh untuk ekor/butir/dus)
                $roundedQty = in_array($ingredient->unit, ['kg', 'liter'])
                    ? ceil($rawQty * 2) / 2
                    : ceil($rawQty);

                $subtotal = (int) round($roundedQty * $ingredient->estimated_unit_price);
                $totalEstimatedCost += $subtotal;

                $itemData = [
                    'recipe_name' => $recipe->name,
                    'ingredient_name' => $ingredient->name,
                    'quantity' => $roundedQty,
                    'unit' => $ingredient->unit,
                    'unit_price' => $ingredient->estimated_unit_price,
                    'subtotal' => $subtotal,
                ];

                if ($ingredient->shopping_phase === 'dry_h_minus_2') {
                    $dryH2[] = $itemData;
                } else {
                    $freshH1[] = $itemData;
                }
            }
        }

        return [
            'mode' => 'self_cook',
            'target_portions' => $targetPortions,
            'shopping_schedule' => [
                'dry_h_minus_2' => $dryH2,
                'fresh_h_minus_1' => $freshH1,
            ],
            'total_estimated_cost' => $totalEstimatedCost,
            'cost_per_portion' => $targetPortions > 0 ? (int) round($totalEstimatedCost / $targetPortions) : 0,
            'whatsapp_summary' => $this->buildWhatsappText($targetPortions, $dryH2, $freshH1, $totalEstimatedCost),
        ];
    }

    private function calculateCateringMode(int $targetPortions, array $selectedRecipeIds): array
    {
        // Rasio standar modern: 60% Buffet Utama, 40% Gubukan (Stall)
        $buffetPortions = (int) ceil($targetPortions * 0.60);
        $stallTotalPortions = (int) ceil($targetPortions * 0.40);

        $stallRecipes = Recipe::whereIn('id', $selectedRecipeIds)->get();
        $stallCount = max(1, $stallRecipes->count());
        $portionsPerStall = (int) ceil($stallTotalPortions / $stallCount);

        $buffetCost = $buffetPortions * 45000; // Estimasi default Rp 45.000/porsi buffet
        $stallCost = $stallTotalPortions * 20000; // Estimasi default Rp 20.000/porsi gubukan
        $totalCost = $buffetCost + $stallCost;

        return [
            'mode' => 'catering',
            'target_portions' => $targetPortions,
            'breakdown' => [
                'buffet_portions' => $buffetPortions,
                'stall_total_portions' => $stallTotalPortions,
                'portions_per_stall' => $portionsPerStall,
            ],
            'total_estimated_cost' => $totalCost,
        ];
    }

    private function buildWhatsappText(int $portions, array $dryH2, array $freshH1, int $totalCost): string
    {
        $lines = ["*DAFTAR BELANJA DAPUR PERNIKAHAN ({$portions} PORSI)*", ""];
        $lines[] = "*1. BELANJA BAHAN KERING (H-2):*";
        foreach ($dryH2 as $item) {
            $lines[] = "- {$item['ingredient_name']}: {$item['quantity']} {$item['unit']}";
        }
        $lines[] = "";
        $lines[] = "*2. BELANJA BAHAN BASAH & SEGAR (H-1):*";
        foreach ($freshH1 as $item) {
            $lines[] = "- {$item['ingredient_name']}: {$item['quantity']} {$item['unit']}";
        }
        $lines[] = "";
        $lines[] = "*Estimasi Total Belanja:* Rp " . number_format($totalCost, 0, ',', '.');
        $lines[] = "_Dihitung otomatis via RancangNikah_";

        return implode("\n", $lines);
    }
}
```

### Controller Inertia (`app/Http/Controllers/CalculatorController.php`)

```php
<?php

namespace App\Http\Controllers;

use App\Models\CulturalPreset;
use App\Models\Recipe;
use App\Services\PortionCalculatorService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class CalculatorController extends Controller
{
    public function index()
    {
        return Inertia::render('Calculator', [
            'presets' => CulturalPreset::where('is_active', true)->get(),
            'recipes' => Recipe::with('ingredients')->get(),
        ]);
    }

    public function calculate(Request $request, PortionCalculatorService $calculator)
    {
        $validated = $request->validate([
            'invitation_count' => 'required|integer|min:20|max:2000',
            'multiplier' => 'required|numeric|min:1|max:5',
            'mode' => 'required|in:self_cook,catering',
            'recipe_ids' => 'required|array|min:1',
            'recipe_ids.*' => 'integer|exists:recipes,id',
        ]);

        $result = $calculator->calculate(
            $validated['invitation_count'],
            (float) $validated['multiplier'],
            $validated['mode'],
            $validated['recipe_ids']
        );

        return response()->json($result);
    }
}
```

---

## 5. `InvitationPdfService` & Template Cetak 2-Up A4 (Spatie Browsershot)

### Service PDF (`app/Services/InvitationPdfService.php`)

```php
<?php

namespace App\Services;

use App\Models\Project;
use SimpleSoftwareIO\QrCode\Facades\QrCode;
use Spatie\Browsershot\Browsershot;

class InvitationPdfService
{
    public function generate2UpA4Pdf(Project $project): string
    {
        // Generate QR Code SVG tajam (vektor) untuk Google Maps & RSVP Digital
        $mapsQrSvg = $project->maps_url
            ? (string) QrCode::format('svg')->size(90)->margin(0)->generate($project->maps_url)
            : '';

        $digitalUrl = url('/u/' . $project->slug);
        $rsvpQrSvg = (string) QrCode::format('svg')->size(90)->margin(0)->generate($digitalUrl);

        $html = view('prints.invitation-2up-a4', [
            'project' => $project,
            'mapsQrSvg' => $mapsQrSvg,
            'rsvpQrSvg' => $rsvpQrSvg,
            'digitalUrl' => $digitalUrl,
        ])->render();

        $outputPath = storage_path("app/public/invitations/undangan-{$project->slug}-2up-a4.pdf");

        if (!is_dir(dirname($outputPath))) {
            mkdir(dirname($outputPath), 0755, true);
        }

        Browsershot::html($html)
            ->format('A4')
            ->margins(6, 6, 6, 6) // Margin aman printer 6mm
            ->showBackground()
            ->scale(1)
            ->save($outputPath);

        return $outputPath;
    }
}
```

### Blade Template Cetak 2-Up A4 (`resources/views/prints/invitation-2up-a4.blade.php`)

```html
<!DOCTYPE html>
<html lang="id">
    <head>
        <meta charset="UTF-8" />
        <title>
            Undangan Cetak 2-Up A4 - {{ $project->groom_nickname }} & {{
            $project->bride_nickname }}
        </title>
        <style>
            @page {
                size: A4 portrait;
                margin: 6mm;
            }
            * {
                box-sizing: border-box;
                margin: 0;
                padding: 0;
            }
            body {
                font-family: 'Georgia', serif;
                background: #ffffff;
                color: #2b1d16;
                width: 198mm;
                height: 285mm;
            }
            /* Grid 2 kolom berdampingan (masing-masing lebar ~98mm x tinggi 282mm, atau bisa dibagi atas-bawah) */
            .sheet-grid {
                display: flex;
                flex-direction: row;
                justify-content: space-between;
                width: 100%;
                height: 100%;
            }
            .card-slot {
                width: 48.8%;
                height: 100%;
                border: 1px dashed #9ca3af; /* Garis bantu potong (Crop Marks) */
                padding: 6mm;
                display: flex;
                flex-direction: column;
                justify-content: space-between;
                background-color: #faf6f0;
                position: relative;
            }
            .ornament-frame {
                border: 2px solid #7a1c24;
                outline: 1px solid #c5a059;
                outline-offset: 3px;
                height: 100%;
                padding: 7mm 5mm;
                display: flex;
                flex-direction: column;
                justify-content: space-between;
                text-align: center;
            }
            .bismillah {
                font-size: 11pt;
                color: #7a1c24;
                font-weight: bold;
                margin-bottom: 4px;
            }
            .intro-text {
                font-size: 8.5pt;
                line-height: 1.4;
                color: #4a3b32;
            }
            .couple-names {
                margin: 8px 0;
            }
            .couple-names h1 {
                font-size: 15pt;
                color: #7a1c24;
                font-weight: bold;
                line-height: 1.2;
            }
            .couple-names .amp {
                font-size: 13pt;
                color: #c5a059;
                margin: 2px 0;
                font-style: italic;
            }
            .parents-text {
                font-size: 8pt;
                color: #5c4b41;
                margin-top: 2px;
            }
            .event-box {
                border-top: 1px solid #c5a059;
                border-bottom: 1px solid #c5a059;
                padding: 6px 0;
                margin: 6px 0;
            }
            .event-date {
                font-size: 10pt;
                font-weight: bold;
                color: #7a1c24;
                text-transform: uppercase;
            }
            .event-time {
                font-size: 8.5pt;
                margin-top: 3px;
                line-height: 1.35;
            }
            .venue-text {
                font-size: 8.5pt;
                margin-top: 4px;
                font-weight: bold;
            }
            .co-hosts {
                font-size: 7.5pt;
                line-height: 1.35;
                color: #3f322b;
                background: rgba(197, 160, 89, 0.12);
                padding: 5px;
                border-radius: 3px;
            }
            .co-hosts strong {
                display: block;
                color: #7a1c24;
                margin-bottom: 2px;
                text-transform: uppercase;
                letter-spacing: 0.5px;
            }
            .qr-footer {
                display: flex;
                justify-content: space-around;
                align-items: center;
                margin-top: 6px;
                padding-top: 5px;
                border-top: 1px dotted #c5a059;
            }
            .qr-item {
                text-align: center;
            }
            .qr-item svg {
                width: 16mm;
                height: 16mm;
            }
            .qr-label {
                font-size: 6.5pt;
                color: #5c4b41;
                margin-top: 2px;
                display: block;
            }
            .watermark-free {
                position: absolute;
                bottom: 2mm;
                right: 4mm;
                font-size: 6.5pt;
                color: #9ca3af;
            }
        </style>
    </head>
    <body>
        <div class="sheet-grid">
            @for ($copy = 1; $copy <= 2; $copy++)
            <div class="card-slot">
                <div class="ornament-frame">
                    <div>
                        <div class="bismillah">
                            Assalamu’alaikum Warahmatullahi Wabarakatuh
                        </div>
                        <p class="intro-text">
                            Dengan memohon rahmat dan ridho Allah SWT, kami
                            bermaksud menyelenggarakan acara pernikahan
                            putra-putri kami:
                        </p>
                    </div>

                    <div class="couple-names">
                        <h1>{{ $project->bride_full_name }}</h1>
                        <p class="parents-text">
                            Putri dari Kel. {{ $project->bride_parents }}
                        </p>

                        <div class="amp">&amp;</div>

                        <h1>{{ $project->groom_full_name }}</h1>
                        <p class="parents-text">
                            Putra dari Kel. {{ $project->groom_parents }}
                        </p>
                    </div>

                    <div class="event-box">
                        <div class="event-date">
                            {{
                            \Carbon\Carbon::parse($project->event_date)->translatedFormat('l,
                            d F Y') }}
                        </div>
                        <div class="event-time">
                            <strong>Akad Nikah:</strong> {{ $project->akad_time
                            }}<br />
                            <strong>Resepsi:</strong> {{
                            $project->reception_time }}
                        </div>
                        <div class="venue-text">
                            Bertempat di: {{ $project->venue_name }}<br />
                            <span style="font-weight: normal; font-size: 8pt;"
                                >{{ $project->venue_address }}</span
                            >
                        </div>
                    </div>

                    @if(!empty($project->co_hosts))
                    <div class="co-hosts">
                        <strong>Turut Mengundang:</strong>
                        {{ is_array($project->co_hosts) ? implode(' • ',
                        $project->co_hosts) : $project->co_hosts }}
                    </div>
                    @endif

                    <div>
                        <p class="intro-text" style="font-size: 7.8pt;">
                            Merupakan suatu kehormatan dan kebahagiaan bagi kami
                            apabila Bapak/Ibu/Saudara(i) berkenan hadir
                            memberikan doa restu.
                        </p>

                        <div class="qr-footer">
                            @if($mapsQrSvg)
                            <div class="qr-item">
                                {!! $mapsQrSvg !!}
                                <span class="qr-label">Scan Lokasi Maps</span>
                            </div>
                            @endif

                            <div class="qr-item">
                                {!! $rsvpQrSvg !!}
                                <span class="qr-label"
                                    >Undangan Digital &amp; RSVP</span
                                >
                            </div>
                        </div>
                    </div>
                </div>

                @if(!$project->is_paid)
                <span class="watermark-free"
                    >Draft Gratis • RancangNikah.id</span
                >
                @endif
            </div>
            @endfor
        </div>
    </body>
</html>
```

---

## 6. Rute Web (`routes/web.php`)

```php
use App\Http\Controllers\CalculatorController;
use App\Models\Project;
use App\Services\InvitationPdfService;
use Illuminate\Support\Facades\Route;

Route::get('/kalkulator', [CalculatorController::class, 'index'])->name('calculator.index');
Route::post('/kalkulator/hitung', [CalculatorController::class, 'calculate'])->name('calculator.calculate');

// Unduh PDF Undangan Cetak 2-Up A4
Route::get('/project/{project:slug}/print-2up', function (Project $project, InvitationPdfService $pdfService) {
    $path = $pdfService->generate2UpA4Pdf($project);
    return response()->download($path);
})->name('project.print.2up');
```
