<?php

namespace Tests\Feature;

use App\Models\CulturalPreset;
use App\Models\Project;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class VendorTest extends TestCase
{
    use RefreshDatabase;

    public function test_vendor_plan_displays_the_prd_price_without_offering_a_fake_payment(): void
    {
        $this->get(route('vendor.plan'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('vendor-plan')
                ->where('plan.price', 149000)
                ->where('plan.billing_period', 'per bulan')
                ->where('paymentAvailable', false)
            );
    }

    public function test_saving_vendor_profile_does_not_activate_a_subscription(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->patch(route('vendor.profile.update'), [
                'vendor_business_name' => 'Studio Rias Contoh',
                'vendor_category' => 'mua',
            ])
            ->assertRedirect(route('vendor.dashboard'));

        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'role' => 'partner_b2b',
            'plan_type' => 'free',
            'vendor_business_name' => 'Studio Rias Contoh',
            'vendor_category' => 'mua',
        ]);

        $this->actingAs($user)
            ->get(route('vendor.dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('vendor-dashboard')
                ->where('subscription.active', false)
                ->where('canManageProjects', false)
                ->has('projects', 0)
            );
    }

    public function test_invalid_vendor_profile_fields_are_rejected(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->from(route('vendor.dashboard'))
            ->patch(route('vendor.profile.update'), [
                'vendor_business_name' => '',
                'vendor_category' => 'admin',
            ])
            ->assertSessionHasErrors(['vendor_business_name', 'vendor_category']);

        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'role' => 'user',
            'plan_type' => 'free',
        ]);
    }

    public function test_only_an_active_vendor_tier_sees_its_client_projects(): void
    {
        $vendor = User::factory()->create([
            'role' => 'partner_b2b',
            'plan_type' => 'partner_monthly',
            'vendor_business_name' => 'Percetakan Acara',
            'vendor_category' => 'printing',
        ]);
        $project = $this->createProjectFor($vendor);

        $this->actingAs($vendor)
            ->get(route('vendor.dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('subscription.active', true)
                ->where('canManageProjects', true)
                ->where('projects.0.id', $project->id)
            );

        $inactiveUser = User::factory()->create();
        $this->createProjectFor($inactiveUser);

        $this->actingAs($inactiveUser)
            ->get(route('vendor.dashboard'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('subscription.active', false)
                ->where('canManageProjects', false)
                ->has('projects', 0)
            );
    }

    private function createProjectFor(User $owner): Project
    {
        $preset = CulturalPreset::query()->create([
            'name' => 'Preset Uji',
            'slug' => 'preset-'.Str::lower(Str::random(8)),
            'guest_multiplier' => 2.5,
        ]);

        return $owner->projects()->create([
            'cultural_preset_id' => $preset->id,
            'concept_type' => 'adat',
            'catering_mode' => 'self_cook',
            'slug' => 'project-'.Str::lower(Str::random(12)),
            'groom_full_name' => 'Nama Mempelai Pria',
            'groom_nickname' => 'Pria',
            'groom_parents' => 'Orang Tua Pria',
            'bride_full_name' => 'Nama Mempelai Wanita',
            'bride_nickname' => 'Wanita',
            'bride_parents' => 'Orang Tua Wanita',
            'invitation_count' => 100,
            'estimated_portions' => 250,
            'event_date' => now()->addMonth()->toDateString(),
            'onboarding_step' => 4,
            'onboarding_completed_at' => now(),
        ]);
    }
}
