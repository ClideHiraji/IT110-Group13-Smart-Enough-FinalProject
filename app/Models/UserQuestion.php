<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class UserQuestion extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'question_text',
        'correct_answer',
        'incorrect_answers',
        'category',
        'difficulty',
        'reference_url',
        'is_public',
    ];

    protected $casts = [
        'incorrect_answers' => 'array',
        'is_public' => 'boolean',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
