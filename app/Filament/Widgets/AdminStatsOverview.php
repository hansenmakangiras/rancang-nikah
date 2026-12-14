<?php

namespace App\Filament\Widgets;

use App\Models\Project;
use App\Models\ProjectGuest;
use App\Models\Recipe;
use App\Models\RitualTemplate;
use App\Models\User;
use Filament\Widgets\StatsOverviewWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;

class AdminStatsOverview extends StatsOverviewWidget
{
    protected function getStats(): array
    {
        $totalUsers = User::query()->count();
        $b2bCount = User::query()->where('role', 'partner_b2b')->count();
        $totalProjects = Project::query()->count();
        $paidProjects = Project::query()->where('is_paid', true)->count();
        $totalGuests = ProjectGuest::query()->count();
        $attendingGuests = ProjectGuest::query()->where('rsvp_status', 'attending')->count();

        return [
            Stat::make('Total Pengguna', (string) $totalUsers)
                ->description("{$b2bCount} Mitra Vendor B2B")
                ->color('success'),
            Stat::make('Proyek Pernikahan', (string) $totalProjects)
                ->description("{$paidProjects} Paket Komplit aktif")
                ->color('primary'),
            Stat::make('Tamu & RSVP', (string) $totalGuests)
                ->description("{$attendingGuests} terkonfirmasi hadir")
                ->color('warning'),
            Stat::make('Master Data Adat', Recipe::query()->count().' Resep')
                ->description(RitualTemplate::query()->count().' template ritual & MC')
                ->color('info'),
        ];
    }
}
