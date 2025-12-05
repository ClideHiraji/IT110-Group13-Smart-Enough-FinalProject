<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

class TriviaService
{
    private string $baseUrl;
    private int $cacheTtl;

    public function __construct()
    {
        $this->baseUrl = config('services.trivia.base_url', 'https://opentdb.com');
        $this->cacheTtl = config('services.trivia.cache_ttl', 3600);
    }

    public function getCategories(): array
    {
        return Cache::remember('trivia_categories', $this->cacheTtl, function () {
            try {
                $response = Http::timeout(10)->get("{$this->baseUrl}/api_category.php");
                
                if ($response->successful()) {
                    return $response->json()['trivia_categories'] ?? [];
                }
            } catch (\Exception $e) {
                Log::error('Failed to fetch trivia categories: ' . $e->getMessage());
            }
            
            return $this->getDefaultCategories();
        });
    }

    public function fetchQuestions(array $params): array
    {
        try {
            sleep(5); // Rate limit: 5 seconds between requests
            
            $response = Http::timeout(15)->get("{$this->baseUrl}/api.php", $params);
            
            if ($response->successful()) {
                $data = $response->json();
                
                if ($data['response_code'] === 0) {
                    return $this->decodeQuestions($data['results']);
                }
                
                return $this->handleErrorCode($data['response_code']);
            }
        } catch (\Exception $e) {
            Log::error('Trivia API error: ' . $e->getMessage());
        }
        
        throw new \Exception('Failed to fetch trivia questions. Please try again.');
    }

    private function decodeQuestions(array $questions): array
    {
        return array_map(function ($q) {
            return [
                'category' => html_entity_decode($q['category'], ENT_QUOTES, 'UTF-8'),
                'type' => $q['type'],
                'difficulty' => $q['difficulty'],
                'question' => html_entity_decode($q['question'], ENT_QUOTES, 'UTF-8'),
                'correct_answer' => html_entity_decode($q['correct_answer'], ENT_QUOTES, 'UTF-8'),
                'incorrect_answers' => array_map(
                    fn($a) => html_entity_decode($a, ENT_QUOTES, 'UTF-8'),
                    $q['incorrect_answers']
                ),
            ];
        }, $questions);
    }

    private function handleErrorCode(int $code): array
    {
        $errors = [
            1 => 'No results found. Try different parameters.',
            2 => 'Invalid parameter.',
            3 => 'Token not found.',
            4 => 'Token empty.',
            5 => 'Rate limit exceeded. Please wait.',
        ];
        
        throw new \Exception($errors[$code] ?? 'Unknown error occurred.');
    }

    private function getDefaultCategories(): array
    {
        return [
            ['id' => 9, 'name' => 'General Knowledge'],
            ['id' => 10, 'name' => 'Books'],
            ['id' => 11, 'name' => 'Film'],
            ['id' => 12, 'name' => 'Music'],
            ['id' => 17, 'name' => 'Science & Nature'],
            ['id' => 18, 'name' => 'Computers'],
            ['id' => 21, 'name' => 'Sports'],
            ['id' => 23, 'name' => 'History'],
        ];
    }
}
