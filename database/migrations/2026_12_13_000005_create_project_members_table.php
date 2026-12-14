<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('project_members', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('invited_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('invited_email');
            $table->enum('role', ['editor', 'viewer'])->default('viewer');
            $table->string('invite_token', 64)->nullable()->unique();
            $table->timestamp('accepted_at')->nullable();
            $table->timestamps();
            $table->unique(['project_id', 'invited_email']);
            $table->unique(['project_id', 'user_id']);
            $table->index(['project_id', 'role', 'accepted_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('project_members');
    }
};
