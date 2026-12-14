<?php

namespace App\Services;

use App\Models\CulturalPreset;
use App\Models\Recipe;

/**
 * @phpstan-type ShoppingItem array{name: string, quantity: float, unit: string, unit_price: int, subtotal: int}
 * @phpstan-type ShoppingPhase array{label: string, items: list<ShoppingItem>, subtotal: int}
 * @phpstan-type SelfCookCalculation array{
 *     mode: 'self_cook',
 *     preset_name: string,
 *     target_portions: int,
 *     shopping_phases: array{dry_h_minus_2: ShoppingPhase, fresh_h_minus_1: ShoppingPhase},
 *     total_estimated_cost: int,
 *     cost_per_portion: int
 * }
 * @phpstan-type CateringCalculation array{
 *     mode: 'catering',
 *     target_portions: int,
 *     allocation: array{buffet_portions: int, stall_portions: int, recommended_stall_menus: int, portions_per_stall: int},
 *     total_estimated_cost: int|null,
 *     cost_per_portion: int|null
 * }
 */
class PortionCalculatorService
{
    /**
     * Menghitung kebutuhan bahan dapur (Mode Masak Sendiri)
     * atau pembagian porsi Buffet vs Gubukan (Mode Katering).
     *
     * @param  array<int, int>  $selectedRecipeIds
     * @return SelfCookCalculation|CateringCalculation
     */
    public function calculate(
        int $culturalPresetId,
        int $invitationCount,
        string $cateringMode = 'self_cook',
        array $selectedRecipeIds = [],
        ?int $cateringPricePerPax = null
    ): array {
        $preset = CulturalPreset::query()->findOrFail($culturalPresetId);
        $targetPortions = (int) ceil($invitationCount * (float) $preset->guest_multiplier);

        if ($cateringMode === 'catering') {
            return $this->calculateCateringMode($targetPortions, $cateringPricePerPax);
        }

        return $this->calculateSelfCookMode($preset, $targetPortions, array_values($selectedRecipeIds));
    }

    /**
     * @param  array<int, int>  $selectedRecipeIds
     * @return SelfCookCalculation
     */
    public function calculateSelfCookShoppingList(
        int $culturalPresetId,
        int $invitationCount,
        array $selectedRecipeIds = []
    ): array {
        $preset = CulturalPreset::query()->findOrFail($culturalPresetId);
        $targetPortions = (int) ceil($invitationCount * (float) $preset->guest_multiplier);

        return $this->calculateSelfCookMode($preset, $targetPortions, array_values($selectedRecipeIds));
    }

    /**
     * @param  list<int>  $selectedRecipeIds
     * @return SelfCookCalculation
     */
    protected function calculateSelfCookMode(CulturalPreset $preset, int $targetPortions, array $selectedRecipeIds): array
    {
        $query = Recipe::with('ingredients')
            ->where('cultural_preset_id', $preset->id)
            ->where('cooking_mode', 'self_cook');

        if (! empty($selectedRecipeIds)) {
            $query->whereIn('id', $selectedRecipeIds);
        }

        $recipes = $query->get();
        $dryAggregated = [];
        $freshAggregated = [];

        foreach ($recipes as $recipe) {
            $scaleFactor = $targetPortions / max(1, $recipe->base_portions);

            foreach ($recipe->ingredients as $ingredient) {
                $key = strtolower(trim($ingredient->name)).'_'.strtolower($ingredient->unit);

                $rawQty = (float) $ingredient->quantity_per_base * $scaleFactor;
                $roundedQty = $this->roundMarketUnit($rawQty, $ingredient->unit);

                if ($ingredient->shopping_phase === 'fresh_h_minus_1') {
                    if (! isset($freshAggregated[$key])) {
                        $freshAggregated[$key] = [
                            'name' => $ingredient->name,
                            'quantity' => 0.0,
                            'unit' => $ingredient->unit,
                            'unit_price' => (int) $ingredient->estimated_unit_price,
                            'subtotal' => 0,
                        ];
                    }

                    $freshAggregated[$key]['quantity'] += $roundedQty;
                    $freshAggregated[$key]['subtotal'] = (int) round(
                        $freshAggregated[$key]['quantity'] * $freshAggregated[$key]['unit_price']
                    );
                } else {
                    if (! isset($dryAggregated[$key])) {
                        $dryAggregated[$key] = [
                            'name' => $ingredient->name,
                            'quantity' => 0.0,
                            'unit' => $ingredient->unit,
                            'unit_price' => (int) $ingredient->estimated_unit_price,
                            'subtotal' => 0,
                        ];
                    }

                    $dryAggregated[$key]['quantity'] += $roundedQty;
                    $dryAggregated[$key]['subtotal'] = (int) round(
                        $dryAggregated[$key]['quantity'] * $dryAggregated[$key]['unit_price']
                    );
                }
            }
        }

        $dryItems = array_values($dryAggregated);
        $freshItems = array_values($freshAggregated);

        $dryTotal = array_sum(array_column($dryItems, 'subtotal'));
        $freshTotal = array_sum(array_column($freshItems, 'subtotal'));

        return [
            'mode' => 'self_cook',
            'preset_name' => $preset->name,
            'target_portions' => $targetPortions,
            'shopping_phases' => [
                'dry_h_minus_2' => [
                    'label' => 'Belanja Bahan Kering (H-2)',
                    'items' => $dryItems,
                    'subtotal' => $dryTotal,
                ],
                'fresh_h_minus_1' => [
                    'label' => 'Belanja Bahan Basah & Segar (H-1 Subuh)',
                    'items' => $freshItems,
                    'subtotal' => $freshTotal,
                ],
            ],
            'total_estimated_cost' => $dryTotal + $freshTotal,
            'cost_per_portion' => $targetPortions > 0 ? (int) round(($dryTotal + $freshTotal) / $targetPortions) : 0,
        ];
    }

    /**
     * @return CateringCalculation
     */
    protected function calculateCateringMode(int $targetPortions, ?int $pricePerPax): array
    {
        $buffetPortions = (int) ceil($targetPortions * 0.60);
        $stallPortions = $targetPortions - $buffetPortions;

        return [
            'mode' => 'catering',
            'target_portions' => $targetPortions,
            'allocation' => [
                'buffet_portions' => $buffetPortions,
                'stall_portions' => $stallPortions,
                'recommended_stall_menus' => 3,
                'portions_per_stall' => (int) ceil($stallPortions / 3),
            ],
            'total_estimated_cost' => $pricePerPax === null ? null : $targetPortions * $pricePerPax,
            'cost_per_portion' => $pricePerPax,
        ];
    }

    protected function roundMarketUnit(float $qty, string $unit): float
    {
        $discreteUnits = ['ekor', 'butir', 'dus', 'ikat', 'paket', 'bungkus'];
        if (in_array(strtolower($unit), $discreteUnits, true)) {
            return ceil($qty);
        }

        // Pembulatan kelipatan 0.5 kg / liter agar praktis dibeli di pasar
        return ceil($qty * 2) / 2;
    }

    /**
     * @param  SelfCookCalculation  $result
     */
    public function formatWhatsAppSummary(array $result): string
    {
        $lines = [
            '*ESTIMASI BELANJA DAPUR — RANCANGNIKAH*',
            "Konsep: {$result['preset_name']} ({$result['target_portions']} Porsi)",
            '------------------------------------',
        ];

        foreach ($result['shopping_phases'] as $phase) {
            $lines[] = "*{$phase['label']}*";
            foreach ($phase['items'] as $item) {
                $price = number_format($item['subtotal'], 0, ',', '.');
                $lines[] = "- {$item['name']}: {$item['quantity']} {$item['unit']} (Rp {$price})";
            }
            $lines[] = '';
        }

        $total = number_format($result['total_estimated_cost'], 0, ',', '.');
        $lines[] = "*TOTAL ESTIMASI: Rp {$total}*";

        return implode("\n", $lines);
    }
}
