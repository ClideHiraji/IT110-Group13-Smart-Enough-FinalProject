import { useEffect, useMemo, useState } from 'react';
import { Head, usePage } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { shuffleArray, getTimerDuration } from '@/lib/utils';

export default function TriviaIndex({ categories }) {
    const { lastTriviaResult } = usePage().props;

    const [config, setConfig] = useState({
        amount: 10,
        category: '',
        difficulty: 'medium',
        type: 'multiple',
    });

    const [questions, setQuestions] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [answers, setAnswers] = useState(lastTriviaResult?.questions_data || []);
    const [timer, setTimer] = useState(null);
    const [intervalId, setIntervalId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [inProgress, setInProgress] = useState(false);
    const [showResults, setShowResults] = useState(!!lastTriviaResult);
    const [error, setError] = useState(null);
    const [selectedAnswer, setSelectedAnswer] = useState(null);
    const [showFeedback, setShowFeedback] = useState(false);
    const [favoritesLoading, setFavoritesLoading] = useState({});

    // cleanup timer
    useEffect(() => {
        return () => {
            if (intervalId) clearInterval(intervalId);
        };
    }, [intervalId]);

    const stopTimer = () => {
        if (intervalId) {
            clearInterval(intervalId);
            setIntervalId(null);
        }
    };

    const startTimer = (difficulty) => {
        stopTimer();
        const duration = getTimerDuration(difficulty);
        setTimer(duration);

        const id = setInterval(() => {
            setTimer(prev => {
                if (prev <= 1) {
                    clearInterval(id);
                    handleTimeout();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        setIntervalId(id);
    };

    const startTrivia = async () => {
        setLoading(true);
        setError(null);
        setShowResults(false);
        setAnswers([]);
        setCurrentIndex(0);
        setSelectedAnswer(null);
        setShowFeedback(false);
        stopTimer();

        try {
            const response = await fetch(route('trivia.generate'), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                },
                body: JSON.stringify(config),
            });

            const data = await response.json();

            if (!data.success || !data.questions || data.questions.length === 0) {
                setError(data.message || 'No questions found. Try a different config.');
                setLoading(false);
                return;
            }

            const prepared = data.questions.map(q => ({
                ...q,
                options: shuffleArray([...q.incorrect_answers, q.correct_answer]),
            }));

            setQuestions(prepared);
            setInProgress(true);
            setLoading(false);
            startTimer(config.difficulty);
        } catch (e) {
            console.error(e);
            setError('Error fetching questions. Please try again.');
            setLoading(false);
        }
    };

    const handleTimeout = () => {
        handleAnswer(null, true);
    };

    const handleAnswer = (answer, isTimeout = false) => {
        if (showFeedback) return;
        stopTimer();

        const currentQ = questions[currentIndex];
        const isCorrect = answer === currentQ.correct_answer;

        setSelectedAnswer(answer);
        setShowFeedback(true);

        const newAnswer = {
            index: currentIndex,
            question: currentQ.question,
            category: currentQ.category,
            difficulty: currentQ.difficulty,
            correctAnswer: currentQ.correct_answer,
            userAnswer: answer,
            isCorrect,
            isTimeout,
            options: currentQ.options,
        };

        const updatedAnswers = [...answers, newAnswer];
        setAnswers(updatedAnswers);

        setTimeout(() => {
            setSelectedAnswer(null);
            setShowFeedback(false);

            if (currentIndex < questions.length - 1) {
                const nextIndex = currentIndex + 1;
                setCurrentIndex(nextIndex);
                startTimer(config.difficulty);
            } else {
                finishGame(updatedAnswers);
            }
        }, 1500);
    };

    const finishGame = async (finalAnswers) => {
        setInProgress(false);
        stopTimer();
        setShowResults(true);

        const score = finalAnswers.filter(a => a.isCorrect).length;

        try {
            await fetch(route('trivia.save'), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                },
                body: JSON.stringify({
                    score,
                    total_questions: finalAnswers.length,
                    difficulty: config.difficulty,
                    category: questions[0]?.category || 'Mixed',
                    type: config.type,
                    questions_data: finalAnswers,
                }),
            });
        } catch (error) {
            console.error('Failed to save attempt:', error);
        }
    };

    const handleFavorite = async (answerObj) => {
        const idx = answerObj.index;
        setFavoritesLoading(prev => ({ ...prev, [idx]: true }));

        try {
            await fetch(route('favorites.store'), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                },
                body: JSON.stringify({
                    question_text: answerObj.question,
                    category: answerObj.category,
                    difficulty: answerObj.difficulty,
                    type: config.type,
                    correct_answer: answerObj.correctAnswer,
                    incorrect_answers: answerObj.options.filter(
                        opt => opt !== answerObj.correctAnswer
                    ),
                }),
            });
        } catch (e) {
            console.error('Favorite failed:', e);
        } finally {
            setFavoritesLoading(prev => ({ ...prev, [idx]: false }));
        }
    };

    const currentQuestion = inProgress ? questions[currentIndex] : null;
    const score = useMemo(
        () => answers.filter(a => a.isCorrect).length,
        [answers]
    );

    return (
        <AuthenticatedLayout>
            <Head title="Trivia" />

            <div className="min-h-screen py-12 px-4">
                <div className="max-w-4xl mx-auto space-y-8">
                    {/* Config */}
                    {!inProgress && !showResults && (
                        <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-white/10 p-8">
                            <h1 className="text-3xl font-bold mb-6 text-white">
                                Configure Your Quiz
                            </h1>

                            {error && (
                                <div className="mb-4 text-sm text-red-400 bg-red-500/10 border border-red-500/40 rounded-lg p-3">
                                    {error}
                                </div>
                            )}

                            <div className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">
                                        Number of Questions: {config.amount}
                                    </label>
                                    <input
                                        type="range"
                                        min="5"
                                        max="20"
                                        value={config.amount}
                                        onChange={e =>
                                            setConfig({
                                                ...config,
                                                amount: parseInt(e.target.value, 10),
                                            })
                                        }
                                        className="w-full"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">
                                        Category
                                    </label>
                                    <select
                                        value={config.category}
                                        onChange={e =>
                                            setConfig({
                                                ...config,
                                                category: e.target.value,
                                            })
                                        }
                                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white"
                                    >
                                        <option value="">Any Category</option>
                                        {categories.map(cat => (
                                            <option key={cat.id} value={cat.id}>
                                                {cat.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">
                                        Difficulty
                                    </label>
                                    <div className="grid grid-cols-3 gap-3">
                                        {['easy', 'medium', 'hard'].map(diff => (
                                            <button
                                                key={diff}
                                                type="button"
                                                onClick={() =>
                                                    setConfig({
                                                        ...config,
                                                        difficulty: diff,
                                                    })
                                                }
                                                className={`py-2 rounded-lg text-sm font-semibold ${
                                                    config.difficulty === diff
                                                        ? 'bg-indigo-600 text-white'
                                                        : 'bg-white/5 text-gray-300 hover:bg-white/10'
                                                }`}
                                            >
                                                {diff.toUpperCase()}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">
                                        Question Type
                                    </label>
                                    <div className="grid grid-cols-2 gap-3">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setConfig({
                                                    ...config,
                                                    type: 'multiple',
                                                })
                                            }
                                            className={`py-2 rounded-lg text-sm font-semibold ${
                                                config.type === 'multiple'
                                                    ? 'bg-indigo-600 text-white'
                                                    : 'bg-white/5 text-gray-300 hover:bg-white/10'
                                            }`}
                                        >
                                            Multiple Choice
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setConfig({
                                                    ...config,
                                                    type: 'boolean',
                                                })
                                            }
                                            className={`py-2 rounded-lg text-sm font-semibold ${
                                                config.type === 'boolean'
                                                    ? 'bg-indigo-600 text-white'
                                                    : 'bg-white/5 text-gray-300 hover:bg-white/10'
                                            }`}
                                        >
                                            True / False
                                        </button>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={startTrivia}
                                    disabled={loading}
                                    className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg font-semibold text-white hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50"
                                >
                                    {loading ? 'Loading...' : 'Start Quiz'}
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Question */}
                    {inProgress && currentQuestion && (
                        <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-white/10 p-8 space-y-6">
                            <div className="flex items-center justify-between">
                                <div className="text-gray-300 text-sm">
                                    Question {currentIndex + 1} of {questions.length}
                                </div>
                                <div
                                    className={`text-2xl font-bold ${
                                        timer <= 5 ? 'text-red-400' : 'text-white'
                                    }`}
                                >
                                    {timer}s
                                </div>
                            </div>

                            <div className="space-y-3">
                                <div className="flex flex-wrap gap-2 text-xs">
                                    <span className="px-2 py-1 rounded-full bg-indigo-500/20 text-indigo-300">
                                        {currentQuestion.category}
                                    </span>
                                    <span className="px-2 py-1 rounded-full bg-white/10 text-gray-200">
                                        {currentQuestion.difficulty}
                                    </span>
                                </div>

                                <h2 className="text-xl font-semibold text-white">
                                    {currentQuestion.question}
                                </h2>
                            </div>

                            <div className="space-y-3">
                                {currentQuestion.options.map((opt, idx) => {
                                    let btnClass = 'bg-white/5 hover:bg-white/10 text-gray-100';

                                    if (showFeedback) {
                                        if (opt === currentQuestion.correct_answer) {
                                            btnClass =
                                                'bg-green-600/50 border border-green-400 text-white';
                                        } else if (opt === selectedAnswer) {
                                            btnClass =
                                                'bg-red-600/50 border border-red-400 text-white';
                                        } else {
                                            btnClass = 'bg-white/5 text-gray-300';
                                        }
                                    }

                                    return (
                                        <button
                                            key={idx}
                                            type="button"
                                            onClick={() =>
                                                !showFeedback && handleAnswer(opt)
                                            }
                                            disabled={showFeedback}
                                            className={`w-full text-left px-4 py-3 rounded-lg ${btnClass}`}
                                        >
                                            {opt}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Results (scoreboard) */}
                    {showResults && !inProgress && (
                        <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-white/10 p-8 space-y-6">
                            <div className="flex justify-between items-center mb-4">
                                <div className="text-left">
                                    <h2 className="text-3xl font-bold text-white">
                                        Your Score: {score} / {answers.length}
                                    </h2>
                                    <p className="text-gray-400 text-sm">
                                        {answers.length > 0
                                            ? Math.round(
                                                  (score / answers.length) * 100
                                              )
                                            : 0}
                                        % correct
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowResults(false);
                                        fetch(route('trivia.clear-last'), {
                                            method: 'POST',
                                            headers: {
                                                'X-CSRF-TOKEN':
                                                    document.querySelector(
                                                        'meta[name="csrf-token"]'
                                                    ).content,
                                            },
                                        });
                                    }}
                                    className="text-gray-400 hover:text-white text-2xl"
                                    title="Exit results"
                                >
                                    ✕
                                </button>
                            </div>

                            <div className="space-y-4 max-h-[60vh] overflow-y-auto">
                                {answers.map((ans, idx) => (
                                    <div
                                        key={idx}
                                        className="border border-white/10 rounded-xl p-4 space-y-3 bg-black/20"
                                    >
                                        <div className="flex justify-between items-center gap-2">
                                            <span className="text-sm text-gray-300">
                                                Q{idx + 1}. {ans.question}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => handleFavorite(ans)}
                                                disabled={favoritesLoading[ans.index]}
                                                className="text-yellow-400 hover:text-yellow-300 text-xl"
                                                title="Add to My Collection"
                                            >
                                                {favoritesLoading[ans.index] ? '⏳' : '★'}
                                            </button>
                                        </div>

                                        <div className="text-sm space-y-1">
                                            <p>
                                                Your answer:{' '}
                                                <span
                                                    className={
                                                        ans.isCorrect
                                                            ? 'text-green-400'
                                                            : 'text-red-400'
                                                    }
                                                >
                                                    {ans.userAnswer ?? 'No answer'}
                                                </span>
                                            </p>
                                            {!ans.isCorrect && (
                                                <p>
                                                    Correct answer:{' '}
                                                    <span className="text-green-400">
                                                        {ans.correctAnswer}
                                                    </span>
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
