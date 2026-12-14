<?php

namespace App\Http\Controllers;

use App\Models\Project;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class VendorController extends Controller
{
    public function plan(): Response
    {
        return Inertia::render('vendor-plan', [
            'plan' => [
                'name' => 'Paket Mitra Vendor',
                'price' => 149000,
                'billing_period' => 'per bulan',
                'audience' => ['MUA / Perias Adat', 'Wedding Organizer skala kecil', 'Percetakan lokal'],
            ],
            'paymentAvailable' => false,
            'dashboardUrl' => route('vendor.dashboard'),
        ]);
    }

    public function dashboard(Request $request): Response
    {
        $user = $request->user();
        $subscriptionActive = $user->role === 'partner_b2b'
            && $user->plan_type === 'partner_monthly';
        $projects = $subscriptionActive
            ? Project::query()
                ->where('user_id', $user->id)
                ->orderByDesc('updated_at')
                ->get()
                ->map(fn (Project $project): array => [
                    'id' => $project->id,
                    'name' => collect([$project->groom_nickname, $project->bride_nickname])
                        ->filter(fn (?string $name) => filled($name))
                        ->implode(' & '),
                    'event_date' => $project->event_date?->format('Y-m-d'),
                    'href' => route('projects.summary.show', $project),
                ])
                ->values()
            : collect();

        return Inertia::render('vendor-dashboard', [
            'profile' => [
                'business_name' => $user->vendor_business_name,
                'category' => $user->vendor_category,
                'email' => $user->email,
            ],
            'subscription' => [
                'active' => $subscriptionActive,
                'tier' => $user->plan_type,
                'price' => 149000,
            ],
            'projects' => $projects,
            'canManageProjects' => $subscriptionActive,
            'urls' => [
                'profile' => route('vendor.profile.update'),
                'createProject' => route('onboarding.create'),
                'dashboard' => route('dashboard'),
                'plan' => route('vendor.plan'),
            ],
            'status' => session('status'),
        ]);
    }

    public function updateProfile(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'vendor_business_name' => ['required', 'string', 'max:150'],
            'vendor_category' => ['required', Rule::in(['mua', 'wo', 'printing', 'other'])],
        ]);

        $user = $request->user();
        $user->vendor_business_name = trim($validated['vendor_business_name']);
        $user->vendor_category = $validated['vendor_category'];
        $user->role = 'partner_b2b';
        $user->save();

        return redirect()->route('vendor.dashboard')
            ->with('status', 'Profil vendor tersimpan. Paket langganan belum aktif karena pembayaran belum tersedia.');
    }
}
