<?php

namespace Tests\Feature;

use App\Models\CulturalPreset;
use App\Models\Project;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_the_login_page(): void
    {
        $response = $this->get(route('dashboard'));
        $response->assertRedirect(route('login'));
    }

    public function test_authenticated_users_without_projects_are_redirected_to_onboarding(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $response = $this->get(route('dashboard'));
        $response->assertRedirect(route('onboarding.create'));
    }

    public function test_authenticated_users_with_a_project_can_visit_the_dashboard(): void
    {
        $user = User::factory()->create();
        $preset = CulturalPreset::create([
            'name' => 'Adat Bugis-Makassar',
            'slug' => 'bugis-makassar',
            'dowry_term' => 'Uang Panai',
            'guest_multiplier' => 2.5,
            'is_active' => true,
        ]);

        Project::create([
            'user_id' => $user->id,
            'cultural_preset_id' => $preset->id,
            'concept_type' => 'adat',
            'catering_mode' => 'self_cook',
            'slug' => 'andi-aisyah',
            'groom_full_name' => 'Andi Pratama',
            'bride_full_name' => 'Sitti Aisyah',
            'groom_nickname' => 'Andi',
            'bride_nickname' => 'Aisyah',
            'groom_parents' => 'Bapak H. Andi & Ibu Hj. Tenri',
            'bride_parents' => 'Bapak Drs. H. Syam & Ibu Hj. Nur',
            'event_date' => '2027-02-14',
            'venue_name' => 'Upperhills Hall',
            'venue_address' => 'Makassar',
            'invitation_count' => 100,
            'estimated_portions' => 250,
            'guest_multiplier' => 2.5,
        ]);

        $this->actingAs($user);

        $response = $this->get(route('dashboard'));
        $response->assertOk();
    }
}
