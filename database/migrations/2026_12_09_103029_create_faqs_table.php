<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('faqs', function (Blueprint $table) {
            $table->uuid('id')->primary();

            $table->foreignUuid('chatbot_id')
                ->constrained('chatbots')
                ->cascadeOnDelete();

            $table->foreignUuid('parent_id')
                ->nullable()
                ->constrained('faqs')
                ->cascadeOnDelete();

            $table->string('question', 255);

            $table->text('answer')->nullable();

            $table->enum('type', [
                'menu',
                'answer',
                'hybrid',
            ])->default('answer');

            $table->unsignedInteger('sort_order')
                ->default(0);

            $table->boolean('is_active')
                ->default(true);

            $table->timestamps();

            $table->index([
                'chatbot_id',
                'parent_id',
                'sort_order',
            ]);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('faqs');
    }
};