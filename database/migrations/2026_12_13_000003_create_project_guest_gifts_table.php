<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('project_guest_gifts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->foreignId('project_guest_id')->nullable()->constrained('project_guests')->nullOnDelete();
            $table->string('guest_name');
            $table->string('gift_type', 16);
            $table->unsignedBigInteger('amount')->nullable();
            $table->string('description')->nullable();
            $table->date('received_on');
            $table->timestamps();
            $table->index(['project_id', 'received_on']);
            $table->index(['project_id', 'gift_type']);
        });

        Schema::table('project_cash_entries', function (Blueprint $table) {
            $table->foreignId('project_guest_gift_id')
                ->nullable()
                ->unique()
                ->constrained('project_guest_gifts')
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('project_cash_entries', function (Blueprint $table) {
            $table->dropForeign(['project_guest_gift_id']);
            $table->dropUnique(['project_guest_gift_id']);
            $table->dropColumn('project_guest_gift_id');
        });

        Schema::dropIfExists('project_guest_gifts');
    }
};
