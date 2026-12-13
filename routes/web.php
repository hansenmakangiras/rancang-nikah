<?php

use App\Http\Controllers\CalculatorController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');
Route::get('/kalkulator', [CalculatorController::class, 'index'])->name('calculator.index');
Route::post('/kalkulator/hitung', [CalculatorController::class, 'calculate'])->name('calculator.calculate');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
});

require __DIR__.'/settings.php';
