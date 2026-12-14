<?php

namespace Database\Seeders;

use App\Models\CulturalPreset;
use App\Models\Project;
use App\Models\ProjectBudgetItem;
use App\Models\ProjectCashEntry;
use App\Models\ProjectChecklistItem;
use App\Models\ProjectGuest;
use App\Models\ProjectGuestGift;
use App\Models\ProjectRundown;
use App\Models\RitualTemplate;
use App\Models\User;
use Illuminate\Database\Seeder;

class DemoProjectSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::query()->where('email', 'admin@rancang-nikah.test')->first()
            ?? User::query()->first();

        if (! $user) {
            return;
        }

        $preset = CulturalPreset::query()->where('slug', 'bugis-makassar')->first();
        if (! $preset) {
            $this->call(RancangNikahSeeder::class);
            $preset = CulturalPreset::query()->where('slug', 'bugis-makassar')->firstOrFail();
        }

        $project = Project::updateOrCreate(
            ['slug' => 'fajar-aisyah'],
            [
                'user_id' => $user->id,
                'cultural_preset_id' => $preset->id,
                'concept_type' => 'adat',
                'catering_mode' => 'self_cook',
                'groom_full_name' => 'Andi Fajar Pratama, S.Kom.',
                'groom_title' => 'Andi',
                'groom_nickname' => 'Fajar',
                'groom_parents' => 'Bapak H. Andi Mappanyukki & Ibu Hj. Andi Tenri',
                'bride_full_name' => 'Sitti Aisyah Nurul, S.E.',
                'bride_title' => 'Sitti',
                'bride_nickname' => 'Aisyah',
                'bride_parents' => 'Bapak Drs. H. Syamsuddin & Ibu Hj. Nurhayati',
                'co_hosts' => 'Keluarga Besar Bone & Gowa',
                'invitation_count' => 120,
                'estimated_portions' => 300,
                'guest_multiplier' => 2.5,
                'event_date' => '2027-02-14',
                'akad_time' => '09:00',
                'resepsi_time' => '11:00',
                'venue_name' => 'Upperhills Convention Hall, Makassar',
                'venue_address' => 'Jl. Metro Tanjung Bunga No. 99, Makassar',
                'maps_url' => 'https://maps.google.com/?q=Upperhills+Makassar',
                'invitation_theme' => 'lipak-sabbe-emerald',
                'is_paid' => true,
                'onboarding_step' => 4,
                'onboarding_completed_at' => now(),
            ]
        );

        if ($project->events()->count() === 0) {
            $project->events()->createMany([
                ['event_type' => 'mappacci', 'event_date' => '2027-02-13', 'start_time' => '19:30', 'end_time' => '21:30'],
                ['event_type' => 'akad', 'event_date' => '2027-02-14', 'start_time' => '09:00', 'end_time' => '10:30'],
                ['event_type' => 'resepsi', 'event_date' => '2027-02-14', 'start_time' => '11:00', 'end_time' => '15:00'],
            ]);
        }

        if ($project->budgetItems()->count() === 0) {
            $gedung = ProjectBudgetItem::create([
                'project_id' => $project->id,
                'category' => 'Venue & Dekorasi',
                'item_name' => 'Sewa Gedung Upperhills & Pelaminan Adat',
                'estimated_amount' => 45000000,
                'actual_amount' => 22500000,
                'is_paid' => false,
            ]);
            $saro = ProjectBudgetItem::create([
                'project_id' => $project->id,
                'category' => 'Dapur & Saro',
                'item_name' => 'Belanja Pasar Toppalada, Nasu Likku & Kue Bosara',
                'estimated_amount' => 18500000,
                'actual_amount' => 5000000,
                'is_paid' => false,
            ]);
            ProjectBudgetItem::create([
                'project_id' => $project->id,
                'category' => 'Busana & Indo Botting',
                'item_name' => 'Paket Baju Bodo, Jas Tutup & Rias Indo Botting',
                'estimated_amount' => 22000000,
                'actual_amount' => 22000000,
                'is_paid' => true,
            ]);

            ProjectCashEntry::create([
                'project_id' => $project->id,
                'type' => 'income',
                'source' => 'dui_menre',
                'description' => 'Dana Dui Menre & Tabungan Keluarga',
                'amount' => 145500000,
                'occurred_on' => '2026-12-10',
            ]);
            ProjectCashEntry::create([
                'project_id' => $project->id,
                'budget_item_id' => $gedung->id,
                'type' => 'expense',
                'source' => 'cash',
                'description' => 'DP Gedung Upperhills Convention Hall',
                'amount' => 22500000,
                'occurred_on' => '2026-12-12',
            ]);
            ProjectCashEntry::create([
                'project_id' => $project->id,
                'budget_item_id' => $saro->id,
                'type' => 'expense',
                'source' => 'cash',
                'description' => 'Panjar Daging Sapi & Ayam Kampung Pasar Terong',
                'amount' => 5000000,
                'occurred_on' => '2026-12-13',
            ]);
        }

        if ($project->guests()->count() === 0) {
            $tamu1 = ProjectGuest::create([
                'project_id' => $project->id,
                'name' => 'H. Andi Mappanyukki & Keluarga',
                'phone' => '081144556677',
                'rsvp_status' => 'attending',
                'pax_count' => 6,
                'gift_amount' => 1500000,
                'gift_notes' => 'Amplop Passolo keluarga inti',
            ]);
            $tamu2 = ProjectGuest::create([
                'project_id' => $project->id,
                'name' => 'Hj. Nurhayati & Ibu-Ibu Majelis Taklim',
                'phone' => '081244556688',
                'rsvp_status' => 'attending',
                'pax_count' => 4,
                'gift_amount' => 750000,
                'gift_notes' => 'Passolo Tunai',
            ]);
            ProjectGuest::create([
                'project_id' => $project->id,
                'name' => 'Tim Engineering PT Makassar Digital',
                'phone' => '081344556699',
                'rsvp_status' => 'pending',
                'pax_count' => 5,
            ]);

            if ($project->guestGifts()->count() === 0) {
                ProjectGuestGift::create([
                    'project_id' => $project->id,
                    'project_guest_id' => $tamu1->id,
                    'guest_name' => $tamu1->name,
                    'gift_type' => 'cash',
                    'amount' => 1500000,
                    'description' => 'Passolo Keluarga Bone',
                    'received_on' => '2026-12-13',
                ]);
                ProjectGuestGift::create([
                    'project_id' => $project->id,
                    'project_guest_id' => $tamu2->id,
                    'guest_name' => $tamu2->name,
                    'gift_type' => 'transfer',
                    'amount' => 750000,
                    'description' => 'Transfer QRIS Passolo',
                    'received_on' => '2026-12-13',
                ]);
            }
        }

        if ($project->rundowns()->count() === 0) {
            $templates = RitualTemplate::query()
                ->where('cultural_preset_id', $project->cultural_preset_id)
                ->orderBy('sequence_order')
                ->get();

            foreach ($templates as $template) {
                ProjectRundown::create([
                    'project_id' => $project->id,
                    'sequence_order' => $template->sequence_order,
                    'time_range' => $template->suggested_time ?? '09:00 - 10:00',
                    'title' => $template->title,
                    'description' => $template->description,
                    'person_in_charge' => 'Panitia Adat & MC',
                    'mc_script' => $template->mc_script_template,
                ]);
            }
        }

        if ($project->checklistItems()->count() === 0) {
            ProjectChecklistItem::create([
                'project_id' => $project->id,
                'created_by' => $user->id,
                'item_name' => 'Beras Putih Kualitas Baik (39 kg)',
                'quantity' => '39 kg',
                'estimated_cost' => 546000,
                'is_checked' => true,
            ]);
            ProjectChecklistItem::create([
                'project_id' => $project->id,
                'created_by' => $user->id,
                'item_name' => 'Daging Sapi Toppalada (18 kg)',
                'quantity' => '18 kg',
                'estimated_cost' => 2520000,
                'is_checked' => false,
            ]);
            ProjectChecklistItem::create([
                'project_id' => $project->id,
                'created_by' => $user->id,
                'item_name' => 'Ayam Kampung Nasu Likku (25 ekor)',
                'quantity' => '25 ekor',
                'estimated_cost' => 1500000,
                'is_checked' => false,
            ]);
        }
    }
}
