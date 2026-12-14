<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('project_checklist_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('item_name');
            $table->string('quantity', 80)->nullable();
            $table->unsignedBigInteger('estimated_cost')->nullable();
            $table->boolean('is_checked')->default(false);
            $table->timestamps();
            $table->index(['project_id', 'is_checked']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('project_checklist_items');
    }
};
