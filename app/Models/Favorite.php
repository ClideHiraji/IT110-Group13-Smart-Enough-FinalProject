<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Favorite extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'question_text',
        'category',
        'difficulty',
        'type',
        'correct_answer',
        'incorrect_answers',
        'note',
    ];

    protected $casts = [
        'incorrect_answers' => 'array',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
