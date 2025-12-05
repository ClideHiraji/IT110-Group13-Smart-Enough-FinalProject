<?php

namespace App\Http\Controllers;

use App\Models\UserQuestion;
use Illuminate\Http\Request;
use App\Services\TriviaCategoryService;
use Inertia\Inertia;

class UserQuestionController extends Controller
{
    public function __construct(private TriviaCategoryService $categories) {}

    public function index(Request $request)
    {
        $questions = $request->user()
            ->userQuestions()
            ->latest()
            ->paginate(10);

        return Inertia::render('MyQuestions/Index', [
            'questions' => $questions,
            'categories' => $this->categories->getCategories(),
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'question_text' => 'required|string|max:500',
            'correct_answer' => 'required|string|max:255',
            'incorrect_answers' => 'required|array|min:1|max:3',
            'incorrect_answers.*' => 'required|string|max:255',
            'category' => 'required|string|max:100',
            'difficulty' => 'required|in:easy,medium,hard',
            'reference_url' => 'nullable|url',
            'is_public' => 'boolean',
        ]);

        $question = UserQuestion::create([
            'user_id' => auth()->id(),
            'question_text' => $request->question_text,
            'correct_answer' => $request->correct_answer,
            'incorrect_answers' => $request->incorrect_answers,
            'category' => $request->category,
            'difficulty' => $request->difficulty,
            'reference_url' => $request->reference_url,
            'is_public' => $request->is_public ?? false,
        ]);

        return redirect()->back()
            ->with('message', 'Question created successfully!');
    }

    public function update(Request $request, UserQuestion $userQuestion)
    {
        $this->authorize('update', $userQuestion);

        $request->validate([
            'question_text' => 'required|string|max:500',
            'correct_answer' => 'required|string|max:255',
            'incorrect_answers' => 'required|array|min:1|max:3',
            'category' => 'required|string|max:100',
            'difficulty' => 'required|in:easy,medium,hard',
            'reference_url' => 'nullable|url',
            'is_public' => 'boolean',
        ]);

        $userQuestion->update($request->all());

        return redirect()->back()
            ->with('message', 'Question updated successfully!');
    }

    public function destroy(UserQuestion $userQuestion)
    {
        $this->authorize('delete', $userQuestion);

        $userQuestion->delete();

        return redirect()->back()
            ->with('message', 'Question deleted successfully!');
    }
}
