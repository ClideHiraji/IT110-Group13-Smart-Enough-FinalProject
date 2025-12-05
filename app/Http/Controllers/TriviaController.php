<?php

namespace App\Http\Controllers;

use App\Services\TriviaService;
use App\Models\TriviaAttempt;
use Illuminate\Http\Request;
use App\Services\TriviaCategoryService;
use Inertia\Inertia;

class TriviaController extends Controller
{
    public function __construct(private TriviaCategoryService $categories) {}

    public function index()
    {
        return Inertia::render('Trivia/Index', [
            'categories' => $this->categories->getCategories(),
        ]);
    }

    public function generate(Request $request)
    {
        $request->validate([
            'amount' => 'required|integer|min:5|max:20',
            'category' => 'nullable|integer',
            'difficulty' => 'required|in:easy,medium,hard',
            'type' => 'required|in:multiple,boolean',
        ]);

        try {
            $params = [
                'amount' => $request->amount,
                'difficulty' => $request->difficulty,
                'type' => $request->type,
            ];

            if ($request->category) {
                $params['category'] = $request->category;
            }

            $questions = $this->triviaService->fetchQuestions($params);

            return response()->json([
                'success' => true,
                'questions' => $questions,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 400);
        }
    }

    public function saveAttempt(Request $request)
    {
        $request->validate([
            'score' => 'required|integer',
            'total_questions' => 'required|integer',
            'difficulty' => 'required|string',
            'category' => 'required|string',
            'type' => 'required|string',
            'questions_data' => 'required|array',
        ]);

        $attempt = TriviaAttempt::create([
            'user_id' => auth()->id(),
            'score' => $request->score,
            'total_questions' => $request->total_questions,
            'difficulty' => $request->difficulty,
            'category' => $request->category,
            'type' => $request->type,
            'questions_data' => $request->questions_data,
        ]);

        // store last result in session so it survives navigation
        session([
            'last_trivia_result' => [
                'score' => $attempt->score,
                'total_questions' => $attempt->total_questions,
                'questions_data' => $attempt->questions_data,
            ],
        ]);

        return response()->json([
            'success' => true,
            'attempt' => $attempt,
        ]);
    }

    public function history()
    {
        $attempts = auth()->user()
            ->triviaAttempts()
            ->latest()
            ->paginate(20);

        return Inertia::render('Trivia/History', [
            'attempts' => $attempts,
        ]);
    }
}
