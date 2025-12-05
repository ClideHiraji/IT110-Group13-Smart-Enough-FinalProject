<?php

namespace App\Http\Controllers;

use App\Models\Favorite;
use Illuminate\Http\Request;
use Inertia\Inertia;

class FavoriteController extends Controller
{
    public function index(Request $request)
    {
        $query = auth()->user()->favorites();

        // Apply filters
        if ($request->difficulty) {
            $query->where('difficulty', $request->difficulty);
        }

        if ($request->category) {
            $query->where('category', 'like', '%' . $request->category . '%');
        }

        if ($request->search) {
            $query->where('question_text', 'like', '%' . $request->search . '%');
        }

        $favorites = $query->latest()->paginate(12);

        return Inertia::render('Collection/Index', [
            'favorites' => $favorites,
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'question_text' => 'required|string',
            'category' => 'required|string',
            'difficulty' => 'required|in:easy,medium,hard',
            'type' => 'required|in:multiple,boolean',
            'correct_answer' => 'required|string',
            'incorrect_answers' => 'required|array',
        ]);

        $hash = md5($request->question_text);

        // Check if already favorited
        $existing = Favorite::where('user_id', auth()->id())
            ->where('api_question_hash', $hash)
            ->first();

        if ($existing) {
            return response()->json([
                'success' => false,
                'message' => 'Already in your collection!',
            ], 409);
        }

        $favorite = Favorite::create([
            'user_id' => auth()->id(),
            'api_question_hash' => $hash,
            'question_text' => $request->question_text,
            'category' => $request->category,
            'difficulty' => $request->difficulty,
            'type' => $request->type,
            'correct_answer' => $request->correct_answer,
            'incorrect_answers' => $request->incorrect_answers,
        ]);

        return response()->json([
            'success' => true,
            'favorite' => $favorite,
            'message' => 'Added to collection!',
        ]);
    }

    public function updateNote(Request $request, Favorite $favorite)
    {
        $validated = $request->validate([
            'note' => ['nullable', 'string', 'max:1000'],
        ]);

        if ($favorite->user_id !== $request->user()->id) {
            abort(403);
        }

        $favorite->update([
            'note' => $validated['note'],
        ]);

        return response()->json(['success' => true]);
    }

    public function destroy(Favorite $favorite)
    {
        $this->authorize('delete', $favorite);

        $favorite->delete();

        return response()->json([
            'success' => true,
            'message' => 'Removed from collection!',
        ]);
    }
}
