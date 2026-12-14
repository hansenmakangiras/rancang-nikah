<?php

namespace App\Http\Controllers;

use App\Models\CulturalPreset;
use App\Services\PortionCalculatorService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class CalculatorController extends Controller
{
    public function __construct(
        protected PortionCalculatorService $calculator
    ) {}

    public function index(): Response
    {
        $presets = CulturalPreset::with(['recipes' => fn ($query) => $query
            ->where('cooking_mode', 'self_cook')
            ->orderBy('name')
            ->select(['id', 'cultural_preset_id', 'name', 'category', 'base_portions'])])
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'guest_multiplier']);
        $defaultPreset = $presets->first();

        $calculation = $defaultPreset
            ? $this->calculator->calculate($defaultPreset->id, 100, 'self_cook')
            : null;

        return Inertia::render('calculator', [
            'presets' => $presets,
            'initialCalculation' => $calculation,
            'calculateUrl' => route('calculator.calculate'),
        ]);
    }

    public function calculate(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'cultural_preset_id' => ['required', Rule::exists('cultural_presets', 'id')->where('is_active', true)],
            'invitation_count' => ['required', 'integer', 'min:20', 'max:5000'],
            'catering_mode' => ['required', 'in:self_cook,catering'],
            'selected_recipe_ids' => ['nullable', 'array'],
            'selected_recipe_ids.*' => [
                'integer',
                Rule::exists('recipes', 'id')
                    ->where('cultural_preset_id', $request->input('cultural_preset_id'))
                    ->where('cooking_mode', 'self_cook'),
            ],
            'catering_price_per_pax' => ['nullable', 'integer', 'min:1'],
        ]);

        $result = $this->calculator->calculate(
            $validated['cultural_preset_id'],
            $validated['invitation_count'],
            $validated['catering_mode'],
            $validated['selected_recipe_ids'] ?? [],
            $validated['catering_price_per_pax'] ?? null
        );

        if ($result['mode'] === 'self_cook') {
            $result['whatsapp_text'] = $this->calculator->formatWhatsAppSummary($result);
        }

        return response()->json($result);
    }
}
