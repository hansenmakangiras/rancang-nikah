<?php

namespace App\Http\Controllers;

use App\Models\Project;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ProjectCheckoutController extends Controller
{
    public function show(Project $project): Response
    {
        Gate::authorize('manageMembers', $project);

        return Inertia::render('project-checkout', [
            'project' => [
                'id' => $project->id,
                'name' => collect([$project->groom_nickname, $project->bride_nickname])
                    ->filter(fn (?string $name) => filled($name))
                    ->implode(' & '),
                'is_paid' => $project->is_paid,
            ],
            'plan' => [
                'name' => 'Paket Komplit',
                'price_range' => 'Rp 79.000–Rp 99.000',
                'billing_period' => 'sekali bayar per acara',
                'features' => [
                    'Ekspor daftar belanja pasar dan dokumen rundown',
                    'Generator naskah MC',
                    'Undangan digital dengan RSVP',
                    'Undangan cetak A5, A6, A4 2-Up, dan F4 2-Up',
                ],
            ],
            'urls' => [
                'summary' => route('projects.summary.show', $project),
                'rundown' => route('projects.rundown.show', $project),
                'vendor' => route('vendor.dashboard'),
            ],
            'paymentAvailable' => false,
        ]);
    }
}
