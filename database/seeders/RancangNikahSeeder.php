<?php

namespace Database\Seeders;

use App\Models\CulturalPreset;
use App\Models\Recipe;
use App\Models\RitualTemplate;
use Illuminate\Database\Seeder;

class RancangNikahSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Preset Adat Bugis-Makassar
        $bugis = CulturalPreset::updateOrCreate(
            ['slug' => 'bugis-makassar'],
            [
                'name' => 'Adat Bugis-Makassar',
                'dowry_term' => 'Uang Panai (Dui Menre) & Sompa',
                'guest_multiplier' => 2.50,
                'is_active' => true,
            ]
        );

        // 2. Preset Modern / Nasional
        $modern = CulturalPreset::updateOrCreate(
            ['slug' => 'modern-nasional'],
            [
                'name' => 'Modern / Nasional',
                'dowry_term' => 'Mahar & Seserahan',
                'guest_multiplier' => 2.00,
                'is_active' => true,
            ]
        );

        // 3. Resep & Takaran Bahan Bugis (Basis 100 Porsi)
        $staple = Recipe::updateOrCreate(
            ['cultural_preset_id' => $bugis->id, 'name' => 'Nasi Putih, Kerupuk & Air Mineral'],
            ['category' => 'staple', 'cooking_mode' => 'self_cook', 'base_portions' => 100]
        );
        $this->upsertIngredients($staple, [
            ['name' => 'Beras Putih Kualitas Baik', 'quantity_per_base' => 13, 'unit' => 'kg', 'shopping_phase' => 'dry_h_minus_2', 'estimated_unit_price' => 14000],
            ['name' => 'Kerupuk Udang Mentah', 'quantity_per_base' => 1.7, 'unit' => 'kg', 'shopping_phase' => 'dry_h_minus_2', 'estimated_unit_price' => 30000],
            ['name' => 'Air Mineral Gelas (Dus isi 48)', 'quantity_per_base' => 4, 'unit' => 'dus', 'shopping_phase' => 'dry_h_minus_2', 'estimated_unit_price' => 22000],
        ]);

        $toppalada = Recipe::updateOrCreate(
            ['cultural_preset_id' => $bugis->id, 'name' => 'Toppalada Daging Sapi Khas Bugis'],
            ['category' => 'main_meat', 'cooking_mode' => 'self_cook', 'base_portions' => 100]
        );
        $this->upsertIngredients($toppalada, [
            ['name' => 'Daging Sapi (Has Dalam / Paha)', 'quantity_per_base' => 5.5, 'unit' => 'kg', 'shopping_phase' => 'fresh_h_minus_1', 'estimated_unit_price' => 140000],
            ['name' => 'Kelapa Parut (untuk Santan)', 'quantity_per_base' => 4, 'unit' => 'butir', 'shopping_phase' => 'fresh_h_minus_1', 'estimated_unit_price' => 10000],
            ['name' => 'Bawang Merah', 'quantity_per_base' => 1, 'unit' => 'kg', 'shopping_phase' => 'fresh_h_minus_1', 'estimated_unit_price' => 40000],
            ['name' => 'Cabai Merah Besar', 'quantity_per_base' => 0.8, 'unit' => 'kg', 'shopping_phase' => 'fresh_h_minus_1', 'estimated_unit_price' => 45000],
            ['name' => 'Gula Merah & Rempah Kering', 'quantity_per_base' => 1, 'unit' => 'paket', 'shopping_phase' => 'dry_h_minus_2', 'estimated_unit_price' => 35000],
        ]);

        $nasuLikku = Recipe::updateOrCreate(
            ['cultural_preset_id' => $bugis->id, 'name' => 'Nasu Likku (Ayam Masak Lengkuas)'],
            ['category' => 'main_poultry', 'cooking_mode' => 'self_cook', 'base_portions' => 100]
        );
        $this->upsertIngredients($nasuLikku, [
            ['name' => 'Ayam Potong / Kampung (Potong 12)', 'quantity_per_base' => 8.5, 'unit' => 'ekor', 'shopping_phase' => 'fresh_h_minus_1', 'estimated_unit_price' => 60000],
            ['name' => 'Lengkuas Muda Parut', 'quantity_per_base' => 1.7, 'unit' => 'kg', 'shopping_phase' => 'fresh_h_minus_1', 'estimated_unit_price' => 15000],
            ['name' => 'Kelapa Parut Sangrai', 'quantity_per_base' => 2.5, 'unit' => 'butir', 'shopping_phase' => 'fresh_h_minus_1', 'estimated_unit_price' => 10000],
            ['name' => 'Bawang Putih & Sereh', 'quantity_per_base' => 0.8, 'unit' => 'kg', 'shopping_phase' => 'fresh_h_minus_1', 'estimated_unit_price' => 38000],
            ['name' => 'Minyak Goreng', 'quantity_per_base' => 3.5, 'unit' => 'liter', 'shopping_phase' => 'dry_h_minus_2', 'estimated_unit_price' => 18000],
        ]);

        $bosara = Recipe::updateOrCreate(
            ['cultural_preset_id' => $bugis->id, 'name' => 'Kue Tradisional Bugis & Bosara (Barongko, Cucuru Bayao)'],
            ['category' => 'traditional_cake', 'cooking_mode' => 'self_cook', 'base_portions' => 100]
        );
        $this->upsertIngredients($bosara, [
            ['name' => 'Paket Bahan Kue Bosara (Pisang Kepok, Telur, Tepung Beras, Gula)', 'quantity_per_base' => 1, 'unit' => 'paket', 'shopping_phase' => 'fresh_h_minus_1', 'estimated_unit_price' => 350000],
        ]);

        // 4. Template Rundown & Teks MC Adat Bugis (Gabungan 1 Hari di Rumah Wanita)
        $rituals = [
            [
                'sequence_order' => 1,
                'title' => 'Kedatangan Rombongan Pria (Mappenre Botting) & Penyambutan (Paduppa)',
                'default_time_range' => '08.15 – 09.00 WITA',
                'description' => 'Penyambutan rombongan mempelai pria di gerbang rumah mempelai wanita dengan tabur benno dan penyerahan simbolis seserahan.',
                'mc_script_template' => 'Assalamualaikum Warahmatullahi Wabarakatuh. Hadirin yang kami muliakan, saat ini telah tiba di hadapan kita rombongan keluarga besar mempelai pria, Ananda {{groom_name}}, putra dari Bapak/Ibu {{groom_parents}}, yang disambut hangat oleh keluarga besar mempelai wanita, Ananda {{bride_name}}.',
            ],
            [
                'sequence_order' => 2,
                'title' => 'Prosesi Akad Nikah & Penyerahan Mahar (Sompa)',
                'default_time_range' => '09.00 – 10.00 WITA',
                'description' => 'Pembacaan ayat suci, khutbah nikah, ijab kabul bersama penghulu KUA, penandatanganan buku nikah, dan penyerahan mahar.',
                'mc_script_template' => 'Kini tibalah kita pada inti acara yang paling sakral, yakni Prosesi Akad Nikah antara Ananda {{groom_name}} dan Ananda {{bride_name}}. Kepada Bapak Penghulu, Wali Nikah, serta para Saksi kami persilakan menempati meja akad.',
            ],
            [
                'sequence_order' => 3,
                'title' => 'Prosesi Mappasikarawa & Sungkeman (Mappatabe)',
                'default_time_range' => '10.00 – 10.30 WITA',
                'description' => 'Sentuhan pertama setelah sah yang dipandu Indo Botting, dilanjutkan sungkeman kepada kedua pasang orang tua.',
                'mc_script_template' => 'Alhamdulillah, sah sudah ikatan suci kedua mempelai. Selanjutnya dipandu oleh Indo Botting, kita saksikan prosesi adat Mappasikarawa sebagai simbol doa keberkahan rumah tangga, yang akan dilanjutkan dengan sungkeman kepada kedua orang tua.',
            ],
            [
                'sequence_order' => 4,
                'title' => 'Resepsi & Jamuan Makan Siang',
                'default_time_range' => '10.30 – 13.30 WITA',
                'description' => 'Kedua mempelai naik ke pelaminan, ramah tamah tamu undangan, dan jamuan hidangan prasmanan.',
                'mc_script_template' => 'Kami persilakan kepada seluruh tamu undangan untuk memberikan doa restu kepada kedua mempelai di pelaminan serta menikmati hidangan jamuan yang telah disediakan oleh keluarga besar.',
            ],
            [
                'sequence_order' => 5,
                'title' => 'Prosesi Mapparola Simbolis & Pemberian Passio',
                'default_time_range' => '13.30 – 14.30 WITA',
                'description' => 'Sambutan penerimaan menantu oleh keluarga pihak pria dan penyematan hadiah bekal (Passio) kepada mempelai wanita di pelaminan.',
                'mc_script_template' => 'Sebagai penutup rangkaian acara hari ini, kita laksanakan prosesi Mapparola simbolis, yakni penerimaan resmi Ananda {{bride_name}} ke dalam keluarga besar Bapak/Ibu {{groom_parents}}, disertai pemberian bekal kasih sayang (Passio).',
            ],
        ];

        foreach ($rituals as $r) {
            RitualTemplate::updateOrCreate(
                [
                    'cultural_preset_id' => $bugis->id,
                    'sequence_order' => $r['sequence_order'],
                ],
                array_merge($r, ['event_mode' => 'combined_one_day'])
            );
        }
    }

    /**
     * @param  list<array<string, mixed>>  $ingredients
     */
    private function upsertIngredients(Recipe $recipe, array $ingredients): void
    {
        foreach ($ingredients as $ingredient) {
            $recipe->ingredients()->updateOrCreate(
                ['name' => $ingredient['name']],
                $ingredient
            );
        }
    }
}
