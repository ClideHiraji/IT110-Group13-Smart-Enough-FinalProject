<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

class TriviaCategoryService
{
    public function getCategories(): array
    {
        return Cache::remember('trivia_categories', 3600, function () {
            $response = Http::get('https://opentdb.com/api_category.php');

            if (! $response->ok()) {
                return [];
            }

            $data = $response->json();

            return $data['trivia_categories'] ?? [];
        });
    }
}
