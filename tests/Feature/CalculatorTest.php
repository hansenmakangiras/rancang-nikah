<?php

namespace Tests\Feature;

use App\Models\CulturalPreset;
use App\Models\Recipe;
use Database\Seeders\RancangNikahSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CalculatorTest extends TestCase
{
    use RefreshDatabase;

    public function test_visitors_can_open_the_calculator_with_a_default_estimate(): void
    {
        $preset = CulturalPreset::create([
            'name' => 'Adat Bugis-Makassar',
            'slug' => 'bugis-makassar',
            'guest_multiplier' => 2.5,
            'is_active' => true,
        ]);

        $preset->recipes()->create([
            'name' => 'Nasi putih',
            'category' => 'staple',
            'cooking_mode' => 'self_cook',
            'base_portions' => 100,
        ]);

        $this->get(route('calculator.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('calculator')
                ->has('presets', 1)
                ->where('initialCalculation.target_portions', 250)
            );
    }

    public function test_catering_estimate_uses_prd_ratio_and_requires_an_explicit_price(): void
    {
        $preset = CulturalPreset::create([
            'name' => 'Modern / Nasional',
            'slug' => 'modern-nasional',
            'guest_multiplier' => 2,
            'is_active' => true,
        ]);

        $this->postJson(route('calculator.calculate'), [
            'cultural_preset_id' => $preset->id,
            'invitation_count' => 101,
            'catering_mode' => 'catering',
        ])
            ->assertOk()
            ->assertJsonPath('target_portions', 202)
            ->assertJsonPath('allocation.buffet_portions', 122)
            ->assertJsonPath('allocation.stall_portions', 80)
            ->assertJsonPath('total_estimated_cost', null);

        $this->postJson(route('calculator.calculate'), [
            'cultural_preset_id' => $preset->id,
            'invitation_count' => 101,
            'catering_mode' => 'catering',
            'catering_price_per_pax' => 50000,
        ])
            ->assertOk()
            ->assertJsonPath('total_estimated_cost', 10100000);
    }

    public function test_recipe_selection_must_match_the_selected_preset(): void
    {
        $preset = CulturalPreset::create([
            'name' => 'Adat Bugis-Makassar',
            'slug' => 'bugis-makassar',
            'guest_multiplier' => 2.5,
            'is_active' => true,
        ]);
        $otherPreset = CulturalPreset::create([
            'name' => 'Modern / Nasional',
            'slug' => 'modern-nasional',
            'guest_multiplier' => 2,
            'is_active' => true,
        ]);
        $recipe = Recipe::create([
            'cultural_preset_id' => $otherPreset->id,
            'name' => 'Menu modern',
            'category' => 'main_meat',
            'cooking_mode' => 'self_cook',
            'base_portions' => 100,
        ]);

        $this->postJson(route('calculator.calculate'), [
            'cultural_preset_id' => $preset->id,
            'invitation_count' => 100,
            'catering_mode' => 'self_cook',
            'selected_recipe_ids' => [$recipe->id],
        ])->assertUnprocessable()
            ->assertJsonValidationErrors('selected_recipe_ids.0');
    }

    public function test_self_cook_estimate_scales_and_rounds_ingredient_quantities(): void
    {
        $preset = CulturalPreset::create([
            'name' => 'Adat Bugis-Makassar',
            'slug' => 'bugis-makassar',
            'guest_multiplier' => 2.5,
            'is_active' => true,
        ]);
        $recipe = $preset->recipes()->create([
            'name' => 'Nasi putih',
            'category' => 'staple',
            'cooking_mode' => 'self_cook',
            'base_portions' => 100,
        ]);
        $recipe->ingredients()->create([
            'name' => 'Beras',
            'quantity_per_base' => 13,
            'unit' => 'kg',
            'shopping_phase' => 'dry_h_minus_2',
            'estimated_unit_price' => 1000,
        ]);

        $this->postJson(route('calculator.calculate'), [
            'cultural_preset_id' => $preset->id,
            'invitation_count' => 101,
            'catering_mode' => 'self_cook',
            'selected_recipe_ids' => [$recipe->id],
        ])
            ->assertOk()
            ->assertJsonPath('target_portions', 253)
            ->assertJsonPath('shopping_phases.dry_h_minus_2.items.0.quantity', 33)
            ->assertJsonPath('shopping_phases.dry_h_minus_2.items.0.subtotal', 33000)
            ->assertJsonPath('total_estimated_cost', 33000);
    }

    public function test_market_shopping_list_print_view_renders_both_shopping_phases(): void
    {
        $html = view('prints.market-shopping-list', [
            'calculation' => [
                'preset_name' => 'Adat Bugis-Makassar',
                'target_portions' => 200,
                'total_estimated_cost' => 15000,
                'cost_per_portion' => 75,
                'shopping_phases' => [
                    'dry_h_minus_2' => [
                        'label' => 'Belanja Bahan Kering (H-2)',
                        'items' => [[
                            'name' => 'Beras',
                            'quantity' => 10,
                            'unit' => 'kg',
                            'unit_price' => 1000,
                            'subtotal' => 10000,
                        ]],
                        'subtotal' => 10000,
                    ],
                    'fresh_h_minus_1' => [
                        'label' => 'Belanja Bahan Basah & Segar (H-1 Subuh)',
                        'items' => [[
                            'name' => 'Ayam',
                            'quantity' => 2.5,
                            'unit' => 'kg',
                            'unit_price' => 2000,
                            'subtotal' => 5000,
                        ]],
                        'subtotal' => 5000,
                    ],
                ],
            ],
        ])->render();

        $this->assertStringContainsString('Belanja Bahan Kering (H-2)', $html);
        $this->assertStringContainsString('Beras', $html);
        $this->assertStringContainsString('Belanja Bahan Basah &amp; Segar (H-1 Subuh)', $html);
        $this->assertStringContainsString('Ayam', $html);
        $this->assertStringContainsString('Rp 10.000', $html);
        $this->assertStringContainsString('Harga merupakan estimasi contoh', $html);
    }

    public function test_rancang_nikah_seeder_can_run_repeatedly_without_duplicates(): void
    {
        $this->seed(RancangNikahSeeder::class);
        $recipeCount = Recipe::count();
        $ingredientCount = DB::table('recipe_ingredients')->count();

        $this->seed(RancangNikahSeeder::class);

        $this->assertSame($recipeCount, Recipe::count());
        $this->assertSame($ingredientCount, DB::table('recipe_ingredients')->count());
    }
}
