<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\ProjectBudgetItem;
use App\Models\ProjectCashEntry;
use App\Services\BudgetReportPdfService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class BudgetController extends Controller
{
    private const BUDGET_CATEGORIES = [
        'gedung_dekorasi' => 'Gedung & Dekorasi',
        'dapur_katering' => 'Dapur & Katering',
        'adat_busana' => 'Adat & Busana',
        'dokumentasi' => 'Dokumentasi',
        'lainnya' => 'Lainnya',
    ];

    private const INCOME_SOURCES = [
        'dui_menre' => 'Dui Menre',
        'tabungan' => 'Tabungan bersama',
        'lainnya' => 'Pemasukan lainnya',
    ];

    public function show(Project $project): Response|RedirectResponse
    {
        Gate::authorize('view', $project);

        if (! $project->onboarding_completed_at) {
            return redirect()->route('onboarding.edit', $project);
        }

        $income = (int) $project->cashEntries()->where('type', 'income')->sum('amount');
        $expenses = (int) $project->cashEntries()->where('type', 'expense')->sum('amount');
        $budgetItems = $project->budgetItems()
            ->orderBy('category')
            ->orderBy('item_name')
            ->get();
        $cashEntries = $project->cashEntries()
            ->with('budgetItem:id,item_name')
            ->orderByDesc('occurred_on')
            ->orderByDesc('id')
            ->paginate(10)
            ->withQueryString()
            ->through(fn (ProjectCashEntry $entry) => [
                'id' => $entry->id,
                'type' => $entry->type,
                'source' => $entry->source,
                'description' => $entry->description,
                'amount' => $entry->amount,
                'occurred_on' => $entry->occurred_on->format('Y-m-d'),
                'budget_item_name' => $entry->budgetItem?->item_name,
            ]);
        $guestGifts = $project->guestGifts()
            ->orderByDesc('received_on')
            ->orderByDesc('id')
            ->get()
            ->map(fn ($gift) => [
                'id' => $gift->id,
                'guest_name' => $gift->guest_name,
                'gift_type' => $gift->gift_type,
                'amount' => $gift->amount,
                'description' => $gift->description,
                'received_on' => $gift->received_on->format('Y-m-d'),
            ])
            ->values();

        return Inertia::render('budget', [
            'project' => [
                'id' => $project->id,
                'name' => collect([$project->groom_nickname, $project->bride_nickname])
                    ->filter(fn (?string $name) => filled($name))
                    ->implode(' & '),
                'concept' => $project->concept_type,
                'event_date' => $project->event_date?->format('Y-m-d'),
            ],
            'summary' => [
                'income' => $income,
                'expenses' => $expenses,
                'balance' => $income - $expenses,
                'planned' => (int) $budgetItems->sum('estimated_amount'),
            ],
            'budgetItems' => $budgetItems->map(fn (ProjectBudgetItem $item) => [
                'id' => $item->id,
                'category' => $item->category,
                'item_name' => $item->item_name,
                'estimated_amount' => (int) $item->estimated_amount,
                'actual_amount' => (int) $item->actual_amount,
                'is_paid' => (bool) $item->is_paid,
            ])->values(),
            'cashEntries' => $cashEntries,
            'guestGifts' => $guestGifts,
            'budgetCategories' => collect(self::BUDGET_CATEGORIES)
                ->map(fn (string $label, string $value) => ['value' => $value, 'label' => $label])
                ->values(),
            'incomeSources' => collect(self::INCOME_SOURCES)
                ->map(fn (string $label, string $value) => ['value' => $value, 'label' => $label])
                ->values(),
            'budgetItemUrl' => route('projects.budget.items.store', $project),
            'cashEntryUrl' => route('projects.budget.transactions.store', $project),
            'passoloUrl' => route('projects.budget.passolo.store', $project),
            'reportUrl' => route('projects.budget.report', $project),
            'dashboardUrl' => route('dashboard'),
            'csrfToken' => csrf_token(),
            'today' => now()->toDateString(),
            'canEdit' => Gate::allows('update', $project),
        ]);
    }

    public function storeBudgetItem(Request $request, Project $project): RedirectResponse
    {
        Gate::authorize('update', $project);

        $validated = $request->validate([
            'category' => ['required', Rule::in(array_keys(self::BUDGET_CATEGORIES))],
            'item_name' => ['required', 'string', 'max:255'],
            'estimated_amount' => ['required', 'integer', 'min:1', 'max:999999999999'],
        ]);

        $project->budgetItems()->create($validated + [
            'actual_amount' => 0,
            'is_paid' => false,
        ]);

        return redirect()->route('projects.budget.show', $project);
    }

    public function storeCashEntry(Request $request, Project $project): RedirectResponse
    {
        Gate::authorize('update', $project);

        $validated = $request->validate([
            'type' => ['required', Rule::in(['income', 'expense'])],
            'source' => ['exclude_unless:type,income', 'required', Rule::in(array_keys(self::INCOME_SOURCES))],
            'budget_item_id' => [
                'exclude_unless:type,expense',
                'required',
                'integer',
                Rule::exists('project_budget_items', 'id')->where('project_id', $project->id),
            ],
            'description' => ['nullable', 'string', 'max:255'],
            'amount' => ['required', 'integer', 'min:1', 'max:999999999999'],
            'occurred_on' => ['required', 'date'],
        ]);

        DB::transaction(function () use ($project, $validated): void {
            $lockedProject = Project::query()->lockForUpdate()->findOrFail($project->id);
            $budgetItem = null;

            if ($validated['type'] === 'expense') {
                $budgetItem = $lockedProject->budgetItems()
                    ->lockForUpdate()
                    ->whereKey((int) $validated['budget_item_id'])
                    ->firstOrFail();
            }

            $lockedProject->cashEntries()->create([
                'budget_item_id' => $budgetItem?->id,
                'type' => $validated['type'],
                'source' => $validated['source'] ?? null,
                'description' => $validated['description'] ?? null,
                'amount' => $validated['amount'],
                'occurred_on' => $validated['occurred_on'],
            ]);

            if ($budgetItem) {
                $budgetItem->increment('actual_amount', (int) $validated['amount']);
                $budgetItem->refresh();
                $budgetItem->update([
                    'is_paid' => $budgetItem->actual_amount >= $budgetItem->estimated_amount,
                ]);
            }
        });

        return redirect()->route('projects.budget.show', $project);
    }

    public function storePassoloGift(Request $request, Project $project): RedirectResponse
    {
        Gate::authorize('update', $project);

        $validated = $request->validate([
            'guest_name' => ['required', 'string', 'max:255'],
            'gift_type' => ['required', Rule::in(['cash', 'item'])],
            'amount' => [
                'exclude_unless:gift_type,cash',
                'required',
                'integer',
                'min:1',
                'max:999999999999',
            ],
            'description' => ['required_if:gift_type,item', 'nullable', 'string', 'max:1000'],
            'received_on' => ['required', 'date'],
        ]);

        DB::transaction(function () use ($project, $validated): void {
            $lockedProject = Project::query()->lockForUpdate()->findOrFail($project->id);
            $guest = $lockedProject->guests()
                ->where('name', $validated['guest_name'])
                ->lockForUpdate()
                ->first();

            if (! $guest) {
                $guest = $lockedProject->guests()->create([
                    'name' => $validated['guest_name'],
                    'pax_count' => 1,
                ]);
            }

            $gift = $lockedProject->guestGifts()->create([
                'project_guest_id' => $guest->id,
                'guest_name' => $guest->name,
                'gift_type' => $validated['gift_type'],
                'amount' => $validated['amount'] ?? null,
                'description' => $validated['description'] ?? null,
                'received_on' => $validated['received_on'],
            ]);

            if ($validated['gift_type'] === 'cash') {
                $amount = (int) $validated['amount'];
                $guest->increment('gift_amount', $amount);

                $lockedProject->cashEntries()->create([
                    'project_guest_gift_id' => $gift->id,
                    'type' => 'income',
                    'source' => 'passolo',
                    'description' => $guest->name.(! empty($validated['description']) ? ': '.$validated['description'] : ''),
                    'amount' => $amount,
                    'occurred_on' => $validated['received_on'],
                ]);
            } else {
                $guest->gift_notes = trim(implode("\n", array_filter([
                    $guest->gift_notes,
                    $validated['description'],
                ])));
                $guest->save();
            }
        });

        return redirect()->route('projects.budget.show', $project);
    }

    public function downloadReport(
        Project $project,
        BudgetReportPdfService $reportService,
    ): BinaryFileResponse|RedirectResponse {
        Gate::authorize('view', $project);

        if (! $project->onboarding_completed_at) {
            return redirect()->route('onboarding.edit', $project);
        }

        $filePath = $reportService->generate($project);

        return response()
            ->download($filePath, 'ringkasan-anggaran-'.$project->slug.'.pdf')
            ->deleteFileAfterSend();
    }
}
