<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('favorites', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('api_question_hash')->index();
            $table->text('question_text');
            $table->string('category');
            $table->enum('difficulty', ['easy', 'medium', 'hard']);
            $table->enum('type', ['multiple', 'boolean']);
            $table->string('correct_answer');
            $table->json('incorrect_answers');
            $table->text('note')->nullable();
            $table->timestamps();
            
            $table->unique(['user_id', 'api_question_hash']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('favorites');
    }
};
