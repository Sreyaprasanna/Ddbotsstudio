<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
   public function up(): void
    {
        Schema::create('chatbots', function (Blueprint $table) {

            $table->uuid('id')->primary();

            $table->foreignUuid('company_id')
                ->unique()
                ->constrained('companies')
                ->cascadeOnDelete();

            $table->uuid('public_id')->unique();

            $table->string('name');

            $table->text('welcome_message')
                ->nullable();

            $table->text('fallback_message')
                ->nullable();

            $table->string('primary_color', 7)
                ->default('#4F46E5');

            $table->string('avatar')->nullable();

            $table->enum('status', [
                'draft',
                'published',
                'inactive'
            ])->default('draft');

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('chatbots');
    }
};
