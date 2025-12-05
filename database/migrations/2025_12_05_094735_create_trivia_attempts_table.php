<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('trivia_attempts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->integer('score');
            $table->integer('total_questions');
            $table->string('difficulty');
            $table->string('category');
            $table->string('type');
            $table->json('questions_data');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('trivia_attempts');
    }
};
