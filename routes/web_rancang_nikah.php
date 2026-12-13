<?php

use App\Http\Controllers\CalculatorController;
use App\Http\Controllers\InvitationPrintController;
use Illuminate\Support\Facades\Route;

// Kalkulator Dapur & Katering Gratis (Publik)
Route::get('/kalkulator', [CalculatorController::class, 'index'])->name('calculator.index');
Route::post('/kalkulator/hitung', [CalculatorController::class, 'calculate'])->name('calculator.calculate');

// Unduh PDF Undangan Cetak 2-Up A4 (Terproteksi Login)
Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/projects/{project}/print-2up', [InvitationPrintController::class, 'download2UpPdf'])
        ->name('projects.print-2up');
});
