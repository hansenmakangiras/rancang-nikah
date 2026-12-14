<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('project_cash_entries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->foreignId('budget_item_id')->nullable()->constrained('project_budget_items')->nullOnDelete();
            $table->string('type', 16);
            $table->string('source', 100)->nullable();
            $table->string('description')->nullable();
            $table->unsignedBigInteger('amount');
            $table->date('occurred_on');
            $table->timestamps();
            $table->index(['project_id', 'type']);
            $table->index(['project_id', 'occurred_on']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('project_cash_entries');
    }
};
