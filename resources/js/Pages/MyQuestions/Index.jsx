import { useState } from 'react';
import { Head, useForm, router } from '@inertiajs/react';
import { motion, AnimatePresence } from 'framer-motion';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function MyQuestionsIndex({ questions, categories }) {
    const [showForm, setShowForm] = useState(false);
    const [editingQuestion, setEditingQuestion] = useState(null);
    
    const { data, setData, post, patch, processing, errors, reset } = useForm({
        question_text: '',
        correct_answer: '',
        incorrect_answers: ['', '', ''],
        category: '',
        difficulty: 'medium',
        reference_url: '',
        is_public: false,
    });

    const submit = (e) => {
        e.preventDefault();
        
        if (editingQuestion) {
            patch(route('user-questions.update', editingQuestion.id), {
                onSuccess: () => {
                    reset();
                    setEditingQuestion(null);
                    setShowForm(false);
                },
            });
        } else {
            post(route('user-questions.store'), {
                onSuccess: () => {
                    reset();
                    setShowForm(false);
                },
            });
        }
    };

    const deleteQuestion = (questionId) => {
        if (!confirm('Are you sure you want to delete this question?')) return;
        
        router.delete(route('user-questions.destroy', questionId));
    };

    const startEdit = (question) => {
        setEditingQuestion(question);
        setData({
            question_text: question.question_text,
            correct_answer: question.correct_answer,
            incorrect_answers: question.incorrect_answers,
            category: question.category,
            difficulty: question.difficulty,
            reference_url: question.reference_url || '',
            is_public: question.is_public,
        });
        setShowForm(true);
    };

    const updateIncorrectAnswer = (index, value) => {
        const newAnswers = [...data.incorrect_answers];
        newAnswers[index] = value;
        setData('incorrect_answers', newAnswers);
    };

    return (
        <AuthenticatedLayout>
            <Head title="My Questions" />

            <div className="min-h-screen py-12 px-4">
                <div className="max-w-4xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <div className="flex justify-between items-center mb-8">
                            <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                                My Questions
                            </h1>
                            <button
                                onClick={() => {
                                    setShowForm(!showForm);
                                    setEditingQuestion(null);
                                    reset();
                                }}
                                className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg font-semibold hover:from-indigo-700 hover:to-purple-700"
                            >
                                {showForm ? 'Cancel' : '+ Add Question'}
                            </button>
                        </div>

                        {/* Add/Edit Form */}
                        <AnimatePresence>
                            {showForm && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="mb-8"
                                >
                                    <form onSubmit={submit} className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-white/10 p-6 space-y-4">
                                        <h2 className="text-2xl font-bold mb-4">
                                            {editingQuestion ? 'Edit Question' : 'Add New Question'}
                                        </h2>

                                        {/* Question Text */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                                Question *
                                            </label>
                                            <textarea
                                                value={data.question_text}
                                                onChange={(e) => setData('question_text', e.target.value)}
                                                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500"
                                                rows="3"
                                                required
                                            />
                                            {errors.question_text && <p className="mt-1 text-sm text-red-400">{errors.question_text}</p>}
                                        </div>

                                        {/* Correct Answer */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                                Correct Answer *
                                            </label>
                                            <input
                                                type="text"
                                                value={data.correct_answer}
                                                onChange={(e) => setData('correct_answer', e.target.value)}
                                                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500"
                                                required
                                            />
                                            {errors.correct_answer && <p className="mt-1 text-sm text-red-400">{errors.correct_answer}</p>}
                                        </div>

                                        {/* Incorrect Answers */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                                Incorrect Answers (1-3) *
                                            </label>
                                            {data.incorrect_answers.map((answer, index) => (
                                                <input
                                                    key={index}
                                                    type="text"
                                                    value={answer}
                                                    onChange={(e) => updateIncorrectAnswer(index, e.target.value)}
                                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 mb-2"
                                                    placeholder={`Incorrect answer ${index + 1}`}
                                                    required={index === 0}
                                                />
                                            ))}
                                            {errors.incorrect_answers && <p className="mt-1 text-sm text-red-400">{errors.incorrect_answers}</p>}
                                        </div>

                                        {/* Category & Difficulty */}
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                                    Category *
                                                </label>
                                                <select
                                                    value={data.category}
                                                    onChange={(e) => setData('category', e.target.value)}
                                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white"
                                                    required
                                                >
                                                    <option value="">Select a category</option>
                                                    {categories.map((cat) => (
                                                        <option key={cat.id} value={cat.name}>
                                                            {cat.name}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                                    Difficulty *
                                                </label>
                                                <select
                                                    value={data.difficulty}
                                                    onChange={(e) => setData('difficulty', e.target.value)}
                                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white"
                                                >
                                                    <option value="easy">Easy</option>
                                                    <option value="medium">Medium</option>
                                                    <option value="hard">Hard</option>
                                                </select>
                                            </div>
                                        </div>

                                        {/* Reference URL */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                                Reference URL (optional)
                                            </label>
                                            <input
                                                type="url"
                                                value={data.reference_url}
                                                onChange={(e) => setData('reference_url', e.target.value)}
                                                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500"
                                                placeholder="https://example.com"
                                            />
                                        </div>

                                        {/* Public Toggle */}
                                        <div className="flex items-center">
                                            <input
                                                type="checkbox"
                                                checked={data.is_public}
                                                onChange={(e) => setData('is_public', e.target.checked)}
                                                className="rounded bg-white/5 border-white/10 text-indigo-600 focus:ring-indigo-500"
                                            />
                                            <label className="ml-2 text-sm text-gray-300">
                                                Make this question public
                                            </label>
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg font-semibold hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50"
                                        >
                                            {processing ? 'Saving...' : editingQuestion ? 'Update Question' : 'Add Question'}
                                        </button>
                                    </form>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Questions List */}
                        {questions.data.length === 0 ? (
                            <div className="text-center py-16 bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-white/10">
                                <div className="text-6xl mb-4">❓</div>
                                <h3 className="text-2xl font-bold mb-2 text-gray-300">No questions yet</h3>
                                <p className="text-gray-500">Create your first question to get started!</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {questions.data.map((question) => (
                                    <motion.div
                                        key={question.id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="bg-gray-900/50 backdrop-blur-xl rounded-xl border border-white/10 p-6"
                                    >
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="flex gap-2">
                                                <span className={`px-2 py-1 rounded text-xs font-semibold ${
                                                    question.difficulty === 'easy' ? 'bg-green-600/20 text-green-400' :
                                                    question.difficulty === 'medium' ? 'bg-yellow-600/20 text-yellow-400' :
                                                    'bg-red-600/20 text-red-400'
                                                }`}>
                                                    {question.difficulty}
                                                </span>
                                                <span className="px-2 py-1 bg-indigo-600/20 text-indigo-400 rounded text-xs font-semibold">
                                                    {question.category}
                                                </span>
                                                {question.is_public && (
                                                    <span className="px-2 py-1 bg-purple-600/20 text-purple-400 rounded text-xs font-semibold">
                                                        Public
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => startEdit(question)}
                                                    className="text-indigo-400 hover:text-indigo-300 text-sm"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => deleteQuestion(question.id)}
                                                    className="text-red-400 hover:text-red-300 text-sm"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </div>

                                        <h3 className="text-lg font-semibold mb-3">{question.question_text}</h3>

                                        <div className="mb-3 p-3 bg-green-600/20 border border-green-600/30 rounded-lg">
                                            <p className="text-sm text-gray-400 mb-1">Correct:</p>
                                            <p className="text-green-400">{question.correct_answer}</p>
                                        </div>

                                        <div className="space-y-2">
                                            <p className="text-sm text-gray-400">Incorrect answers:</p>
                                            {question.incorrect_answers.filter(a => a).map((answer, index) => (
                                                <div key={index} className="p-2 bg-red-600/10 border border-red-600/20 rounded text-sm text-gray-300">
                                                    {answer}
                                                </div>
                                            ))}
                                        </div>

                                        {question.reference_url && (
                                            <a
                                                href={question.reference_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-block mt-3 text-sm text-indigo-400 hover:text-indigo-300"
                                            >
                                                📎 Reference Link
                                            </a>
                                        )}
                                    </motion.div>
                                ))}
                            </div>
                        )}

                        {/* Pagination */}
                        {questions.links && questions.links.length > 3 && (
                            <div className="mt-8 flex justify-center gap-2">
                                {questions.links.map((link, index) => (
                                    <button
                                        key={index}
                                        onClick={() => link.url && router.visit(link.url)}
                                        disabled={!link.url}
                                        className={`px-4 py-2 rounded-lg ${
                                            link.active
                                                ? 'bg-indigo-600 text-white'
                                                : link.url
                                                ? 'bg-white/5 hover:bg-white/10 text-gray-300'
                                                : 'bg-white/5 text-gray-600 cursor-not-allowed'
                                        }`}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                ))}
                            </div>
                        )}
                    </motion.div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
