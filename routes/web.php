<?php

use App\Http\Controllers\BudgetController;
use App\Http\Controllers\CalculatorController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\InvitationGeneratorController;
use App\Http\Controllers\InvitationPrintController;
use App\Http\Controllers\OnboardingController;
use App\Http\Controllers\ProjectChecklistController;
use App\Http\Controllers\ProjectCheckoutController;
use App\Http\Controllers\ProjectCommitteeController;
use App\Http\Controllers\ProjectGuestController;
use App\Http\Controllers\ProjectMemberController;
use App\Http\Controllers\ProjectRundownController;
use App\Http\Controllers\ProjectShoppingListController;
use App\Http\Controllers\ProjectSummaryController;
use App\Http\Controllers\PublicInvitationController;
use App\Http\Controllers\VendorController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', fn () => Inertia::render('landing'))->name('home');
Route::get('/kalkulator', [CalculatorController::class, 'index'])->name('calculator.index');
Route::post('/kalkulator/hitung', [CalculatorController::class, 'calculate'])->name('calculator.calculate');
Route::get('/undangan/{project:slug}', [PublicInvitationController::class, 'show'])->name('invitation.public.show');
Route::post('/undangan/{project:slug}/rsvp', [PublicInvitationController::class, 'rsvp'])
    ->middleware('throttle:10,1')
    ->name('invitation.public.rsvp');
Route::get('/mitra-vendor', [VendorController::class, 'plan'])->name('vendor.plan');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/onboarding', [OnboardingController::class, 'create'])->name('onboarding.create');
    Route::post('/onboarding', [OnboardingController::class, 'store'])->name('onboarding.store');
    Route::get('/onboarding/{project}', [OnboardingController::class, 'edit'])->name('onboarding.edit');
    Route::patch('/onboarding/{project}', [OnboardingController::class, 'update'])->name('onboarding.update');
    Route::get('/dashboard', DashboardController::class)->name('dashboard');
    Route::get('/mitra-vendor/dashboard', [VendorController::class, 'dashboard'])->name('vendor.dashboard');
    Route::patch('/mitra-vendor/profile', [VendorController::class, 'updateProfile'])->name('vendor.profile.update');
    Route::get('/projects/{project}/summary', [ProjectSummaryController::class, 'show'])->name('projects.summary.show');
    Route::get('/projects/{project}/checkout', [ProjectCheckoutController::class, 'show'])->name('projects.checkout.show');
    Route::get('/projects/{project}/market-shopping-list.pdf', [ProjectShoppingListController::class, 'download'])->name('projects.market-shopping-list.pdf');
    Route::get('/projects/{project}/rundown', [ProjectRundownController::class, 'show'])->name('projects.rundown.show');
    Route::post('/projects/{project}/rundown/generate', [ProjectRundownController::class, 'generate'])->name('projects.rundown.generate');
    Route::post('/projects/{project}/rundown/items', [ProjectRundownController::class, 'store'])->name('projects.rundown.items.store');
    Route::patch('/projects/{project}/rundown/items/{rundown}', [ProjectRundownController::class, 'update'])->name('projects.rundown.items.update');
    Route::post('/projects/{project}/rundown/items/{rundown}/move', [ProjectRundownController::class, 'move'])->name('projects.rundown.items.move');
    Route::delete('/projects/{project}/rundown/items/{rundown}', [ProjectRundownController::class, 'destroy'])->name('projects.rundown.items.destroy');
    Route::get('/projects/{project}/rundown.pdf', [ProjectRundownController::class, 'downloadPdf'])->name('projects.rundown.pdf');
    Route::get('/projects/{project}/invitations', [InvitationGeneratorController::class, 'show'])->name('projects.invitations.show');
    Route::patch('/projects/{project}/invitations', [InvitationGeneratorController::class, 'update'])->name('projects.invitations.update');
    Route::get('/projects/{project}/invitations/pdf', [InvitationGeneratorController::class, 'downloadPdf'])->name('projects.invitations.pdf');
    Route::get('/projects/{project}/guests', [ProjectGuestController::class, 'index'])->name('projects.guests.index');
    Route::post('/projects/{project}/guests', [ProjectGuestController::class, 'store'])->name('projects.guests.store');
    Route::delete('/projects/{project}/guests/{guest}', [ProjectGuestController::class, 'destroy'])->name('projects.guests.destroy');
    Route::get('/projects/{project}/guests/export.csv', [ProjectGuestController::class, 'export'])->name('projects.guests.export');
    Route::get('/projects/{project}/guests/{guest}/invitation-print', [InvitationPrintController::class, 'download'])->name('projects.guests.invitation-print');
    Route::get('/projects/{project}/settings/access', [ProjectMemberController::class, 'show'])->name('projects.access.show');
    Route::post('/projects/{project}/members', [ProjectMemberController::class, 'store'])->name('projects.members.store');
    Route::patch('/projects/{project}/members/{member}', [ProjectMemberController::class, 'updateRole'])->name('projects.members.update');
    Route::delete('/projects/{project}/members/{member}', [ProjectMemberController::class, 'destroy'])->name('projects.members.destroy');
    Route::get('/projects/{project}/committee', [ProjectCommitteeController::class, 'show'])->name('projects.committee.show');
    Route::post('/projects/{project}/committee/checklist', [ProjectChecklistController::class, 'store'])->name('projects.committee.checklist.store');
    Route::patch('/projects/{project}/committee/checklist/{item}', [ProjectChecklistController::class, 'update'])->name('projects.committee.checklist.update');
    Route::delete('/projects/{project}/committee/checklist/{item}', [ProjectChecklistController::class, 'destroy'])->name('projects.committee.checklist.destroy');
    Route::get('/projects/{project}/budget', [BudgetController::class, 'show'])->name('projects.budget.show');
    Route::post('/projects/{project}/budget/items', [BudgetController::class, 'storeBudgetItem'])->name('projects.budget.items.store');
    Route::post('/projects/{project}/budget/transactions', [BudgetController::class, 'storeCashEntry'])->name('projects.budget.transactions.store');
    Route::post('/projects/{project}/budget/passolo', [BudgetController::class, 'storePassoloGift'])->name('projects.budget.passolo.store');
    Route::get('/projects/{project}/budget/report', [BudgetController::class, 'downloadReport'])->name('projects.budget.report');
});

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/panitia/undangan/{token}', [ProjectMemberController::class, 'showInvitation'])->name('project-members.accept.show');
    Route::post('/panitia/undangan/{token}', [ProjectMemberController::class, 'acceptInvitation'])->name('project-members.accept');
});

require __DIR__.'/settings.php';
