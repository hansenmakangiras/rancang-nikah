<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminPanelTest extends TestCase
{
    use RefreshDatabase;

    public function test_non_admin_users_cannot_access_the_admin_panel(): void
    {
        $user = User::factory()->create(['role' => 'user']);

        $this->actingAs($user)
            ->get('/admin')
            ->assertForbidden();
    }

    public function test_admin_users_can_access_the_admin_panel_and_all_resources(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($admin);

        foreach ([
            '/admin',
            '/admin/users',
            '/admin/users/create',
            '/admin/projects',
            '/admin/projects/create',
            '/admin/cultural-presets',
            '/admin/cultural-presets/create',
            '/admin/recipes',
            '/admin/recipes/create',
            '/admin/ritual-templates',
            '/admin/ritual-templates/create',
        ] as $path) {
            $this->get($path)->assertOk();
        }
    }
}
