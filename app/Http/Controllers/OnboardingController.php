<?php

namespace App\Http\Controllers;

use App\Models\CulturalPreset;
use App\Models\Project;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class OnboardingController extends Controller
{
    public function create(): Response|RedirectResponse
    {
        $draft = request()->user()->projects()
            ->whereNull('onboarding_completed_at')
            ->orderByDesc('id')
            ->first();

        if ($draft) {
            return redirect()->route('onboarding.edit', $draft);
        }

        return $this->renderWizard();
    }

    public function edit(Project $project): Response
    {
        $this->ensureProjectOwner($project);

        return $this->renderWizard($project);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $this->validateStep($request);

        if ($validated['step'] !== 1) {
            throw ValidationException::withMessages([
                'step' => 'Mulai pengaturan dari langkah pertama.',
            ]);
        }

        $preset = CulturalPreset::query()->findOrFail((int) $validated['cultural_preset_id']);
        $project = DB::transaction(function () use ($request, $validated, $preset): Project {
            $user = $request->user()->newQuery()
                ->whereKey($request->user()->id)
                ->lockForUpdate()
                ->firstOrFail();
            $project = $user->projects()
                ->whereNull('onboarding_completed_at')
                ->orderByDesc('id')
                ->first();

            if (! $project) {
                $project = $user->projects()->create([
                    'cultural_preset_id' => $preset->id,
                    'concept_type' => $validated['concept_type'],
                    'catering_mode' => $validated['catering_mode'],
                    'slug' => 'pernikahan-'.Str::lower(Str::random(12)),
                    'groom_full_name' => '',
                    'groom_nickname' => '',
                    'groom_parents' => '',
                    'bride_full_name' => '',
                    'bride_nickname' => '',
                    'bride_parents' => '',
                    'invitation_count' => 100,
                    'estimated_portions' => (int) ceil(100 * (float) $preset->guest_multiplier),
                    'guest_multiplier' => $preset->guest_multiplier,
                    'onboarding_step' => 0,
                ]);
            }

            $this->saveStep($project, $validated);

            return $project->refresh();
        });

        return $this->savedResponse($project);
    }

    public function update(Request $request, Project $project): JsonResponse
    {
        $this->ensureProjectOwner($project);
        $validated = $this->validateStep($request, $project);

        if ($validated['step'] > $project->onboarding_step + 1 && ! $project->onboarding_completed_at) {
            throw ValidationException::withMessages([
                'step' => 'Selesaikan langkah sebelumnya sebelum melanjutkan.',
            ]);
        }

        $this->saveStep($project, $validated);

        return $this->savedResponse($project->refresh());
    }

    private function renderWizard(?Project $project = null): Response
    {
        $project?->load('events');
        $completed = (bool) $project?->onboarding_completed_at;
        $initialStep = $project
            ? ($completed ? 4 : min($project->onboarding_step + 1, 4))
            : 1;

        return Inertia::render('onboarding', [
            'presets' => CulturalPreset::query()
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'slug', 'guest_multiplier']),
            'project' => $project ? $this->projectData($project) : null,
            'initialStep' => $initialStep,
            'userId' => request()->user()->id,
            'storeUrl' => route('onboarding.store'),
            'updateUrl' => $project ? route('onboarding.update', $project) : null,
            'dashboardUrl' => route('dashboard'),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function projectData(Project $project): array
    {
        return [
            'id' => $project->id,
            'concept_type' => $project->concept_type,
            'cultural_preset_id' => $project->cultural_preset_id,
            'catering_mode' => $project->catering_mode,
            'groom_title' => $project->groom_title ?? '',
            'groom_full_name' => $project->groom_full_name,
            'groom_nickname' => $project->groom_nickname,
            'groom_parents' => $project->groom_parents,
            'bride_title' => $project->bride_title ?? '',
            'bride_full_name' => $project->bride_full_name,
            'bride_nickname' => $project->bride_nickname,
            'bride_parents' => $project->bride_parents,
            'co_hosts' => $project->co_hosts ?? '',
            'venue_name' => $project->venue_name ?? '',
            'venue_address' => $project->venue_address ?? '',
            'maps_url' => $project->maps_url ?? '',
            'events' => $project->events->map(fn ($event) => [
                'event_type' => $event->event_type,
                'event_date' => $event->event_date?->format('Y-m-d') ?? '',
                'start_time' => $event->start_time ?? '',
                'end_time' => $event->end_time ?? '',
            ])->values(),
            'invitation_count' => $project->invitation_count,
            'guest_multiplier' => $project->guest_multiplier,
            'updated_at' => $project->updated_at?->toISOString(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function validateStep(Request $request, ?Project $project = null): array
    {
        $metadata = $request->validate([
            'step' => ['required', 'integer', 'between:1,4'],
            'is_complete' => ['required', 'boolean'],
        ]);
        $step = (int) $metadata['step'];
        $isComplete = (bool) $metadata['is_complete'];

        if (! $project && $step !== 1) {
            throw ValidationException::withMessages([
                'step' => 'Mulai pengaturan dari langkah pertama.',
            ]);
        }

        $rules = match ($step) {
            1 => [
                'concept_type' => ['required', Rule::in(['adat', 'modern', 'hybrid'])],
                'cultural_preset_id' => ['required', Rule::exists('cultural_presets', 'id')->where('is_active', true)],
                'catering_mode' => ['required', Rule::in(['self_cook', 'catering'])],
            ],
            2 => $this->coupleRules($isComplete),
            3 => $this->scheduleRules($isComplete),
            4 => [
                'invitation_count' => [$isComplete ? 'required' : 'sometimes', 'integer', 'min:1', 'max:5000'],
                'guest_multiplier' => [$isComplete ? 'required' : 'sometimes', 'numeric', 'between:0.1,10'],
            ],
            default => throw ValidationException::withMessages([
                'step' => 'Langkah tidak valid.',
            ]),
        };

        $validated = array_merge($metadata, $request->validate($rules));

        if ($step === 3 && $isComplete) {
            $submittedEvents = is_array($validated['events'] ?? null)
                ? array_values(array_filter($validated['events'], 'is_array'))
                : [];
            $eventTypes = collect($submittedEvents)->pluck('event_type')->all();

            if (! in_array('akad', $eventTypes, true) || ! in_array('resepsi', $eventTypes, true)) {
                throw ValidationException::withMessages([
                    'events' => 'Jadwal wajib mencakup akad dan resepsi.',
                ]);
            }
        }

        return $validated;
    }

    /**
     * @return array<string, list<mixed>>
     */
    private function coupleRules(bool $isComplete): array
    {
        $required = $isComplete ? 'required' : 'sometimes';

        return [
            'groom_title' => ['sometimes', 'nullable', 'string', 'max:100'],
            'groom_full_name' => [$required, 'string', 'max:255'],
            'groom_nickname' => [$required, 'string', 'max:100'],
            'groom_parents' => [$required, 'string', 'max:255'],
            'bride_title' => ['sometimes', 'nullable', 'string', 'max:100'],
            'bride_full_name' => [$required, 'string', 'max:255'],
            'bride_nickname' => [$required, 'string', 'max:100'],
            'bride_parents' => [$required, 'string', 'max:255'],
            'co_hosts' => ['sometimes', 'nullable', 'string', 'max:5000'],
        ];
    }

    /**
     * @return array<string, list<mixed>>
     */
    private function scheduleRules(bool $isComplete): array
    {
        $required = $isComplete ? 'required' : 'sometimes';

        return [
            'venue_name' => [$required, 'string', 'max:255'],
            'venue_address' => [$required, 'string', 'max:2000'],
            'maps_url' => ['sometimes', 'nullable', 'url', 'max:2048'],
            'events' => [$required, 'array', 'min:2', 'max:3'],
            'events.*.event_type' => ['required', 'string', 'distinct', Rule::in(['mappacci', 'akad', 'resepsi'])],
            'events.*.event_date' => [$isComplete ? 'required' : 'sometimes', 'nullable', 'date'],
            'events.*.start_time' => [$isComplete ? 'required' : 'sometimes', 'nullable', 'date_format:H:i'],
            'events.*.end_time' => ['sometimes', 'nullable', 'date_format:H:i'],
        ];
    }

    /**
     * @param  array<string, mixed>  $data
     */
    private function saveStep(Project $project, array $data): void
    {
        DB::transaction(function () use ($project, $data): void {
            $step = (int) $data['step'];
            $isComplete = (bool) $data['is_complete'];

            if ($step === 1) {
                $presetChanged = $project->exists && $project->cultural_preset_id !== (int) $data['cultural_preset_id'];
                $project->fill([
                    'concept_type' => $data['concept_type'],
                    'cultural_preset_id' => $data['cultural_preset_id'],
                    'catering_mode' => $data['catering_mode'],
                ]);

                if ($presetChanged) {
                    $project->guest_multiplier = CulturalPreset::query()->findOrFail((int) $data['cultural_preset_id'])->guest_multiplier;
                }
            }

            if ($step === 2) {
                $project->fill(array_intersect_key($data, array_flip([
                    'groom_title', 'groom_full_name', 'groom_nickname', 'groom_parents',
                    'bride_title', 'bride_full_name', 'bride_nickname', 'bride_parents', 'co_hosts',
                ])));

                if ($project->groom_nickname !== '' && $project->bride_nickname !== '') {
                    $names = Str::slug($project->groom_nickname.'-'.$project->bride_nickname) ?: 'pernikahan';
                    $project->slug = $names.'-'.$project->id;
                }
            }

            if ($step === 3) {
                $project->fill(array_intersect_key($data, array_flip(['venue_name', 'venue_address', 'maps_url'])));

                if (array_key_exists('events', $data) && is_array($data['events'])) {
                    $project->events()->delete();
                    $project->events()->createMany($data['events']);

                    $eventRows = array_values(array_filter($data['events'], 'is_array'));
                    $events = collect($eventRows)->keyBy('event_type');
                    $akad = $events->get('akad');
                    $resepsi = $events->get('resepsi');
                    $project->event_date = $resepsi['event_date'] ?? $akad['event_date'] ?? null;
                    $project->akad_time = $akad['start_time'] ?? $project->akad_time;
                    $project->resepsi_time = $resepsi['start_time'] ?? $project->resepsi_time;
                }
            }

            if ($step === 4) {
                $project->fill(array_intersect_key($data, array_flip(['invitation_count', 'guest_multiplier'])));

                if (isset($data['invitation_count'], $data['guest_multiplier'])) {
                    $project->estimated_portions = max(0, (int) ceil((int) $data['invitation_count'] * (float) $data['guest_multiplier']));
                }
            }

            if ($isComplete) {
                $project->onboarding_step = max($project->onboarding_step, $step);

                if ($step === 4) {
                    $project->onboarding_completed_at ??= now();
                }
            }

            $project->save();
        });
    }

    private function savedResponse(Project $project): JsonResponse
    {
        return response()->json([
            'project_id' => $project->id,
            'update_url' => route('onboarding.update', $project),
            'next_step' => $project->onboarding_completed_at ? 4 : min($project->onboarding_step + 1, 4),
            'estimated_portions' => $project->estimated_portions,
            'completed' => (bool) $project->onboarding_completed_at,
        ]);
    }

    private function ensureProjectOwner(Project $project): void
    {
        abort_unless($project->user_id === request()->user()->id, 403);
    }
}
