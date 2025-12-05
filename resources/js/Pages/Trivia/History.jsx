import { useState } from 'react';
import { Head } from '@inertiajs/react';
import { motion } from 'framer-motion';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatDate } from '@/lib/utils';

export default function TriviaHistory({ attempts }) {
    const [selectedAttempt, setSelectedAttempt] = useState(null);

    const getScoreColor = (score, total) => {
        const percentage = (score / total) * 100;
        if (percentage >= 80) return 'text-green-400';
        if (percentage >= 60) return 'text-yellow-400';
        return 'text-red-400';
    };

    return (
        <AuthenticatedLayout>
            <Head title="History" />

            <div className="min-h-screen py-12 px-4">
                <div className="max-w-6xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <h1 className="text-4xl font-bold mb-8 bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                            Trivia History
                        </h1>

                        {attempts.data.length === 0 ? (
                            <div className="text-center py-16 bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-white/10">
                                <div className="text-6xl mb-4">📊</div>
                                <h3 className="text-2xl font-bold mb-2 text-gray-300">No attempts yet</h3>
                                <p className="text-gray-500">Start playing trivia to see your history!</p>
                            </div>
                        ) : (
                            <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden">
                                <table className="w-full">
                                    <thead className="bg-white/5">
                                        <tr>
                                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Date</th>
                                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Category</th>
                                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Difficulty</th>
                                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Type</th>
                                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Score</th>
                                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/10">
                                        {attempts.data.map((attempt) => (
                                            <tr key={attempt.id} className="hover:bg-white/5">
                                                <td className="px-6 py-4 text-sm text-gray-300">
                                                    {formatDate(attempt.created_at)}
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-300">
                                                    {attempt.category}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-2 py-1 rounded text-xs font-semibold ${
                                                        attempt.difficulty === 'easy' ? 'bg-green-600/20 text-green-400' :
                                                        attempt.difficulty === 'medium' ? 'bg-yellow-600/20 text-yellow-400' :
                                                        'bg-red-600/20 text-red-400'
                                                    }`}>
                                                        {attempt.difficulty}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-300">
                                                    {attempt.type === 'multiple' ? 'Multiple Choice' : 'True/False'}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`text-lg font-bold ${getScoreColor(attempt.score, attempt.total_questions)}`}>
                                                        {attempt.score}/{attempt.total_questions}
                                                    </span>
                                                    <span className="text-sm text-gray-500 ml-2">
                                                        ({Math.round((attempt.score / attempt.total_questions) * 100)}%)
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <button
                                                        onClick={() => setSelectedAttempt(selectedAttempt?.id === attempt.id ? null : attempt)}
                                                        className="text-indigo-400 hover:text-indigo-300 text-sm font-semibold"
                                                    >
                                                        {selectedAttempt?.id === attempt.id ? 'Hide' : 'View Details'}
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>

                                {/* Pagination */}
                                {attempts.links && attempts.links.length > 3 && (
                                    <div className="px-6 py-4 bg-white/5 flex justify-center gap-2">
                                        {attempts.links.map((link, index) => (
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
                            </div>
                        )}

                        {/* Details Modal */}
                        {selectedAttempt && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="mt-8 bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-white/10 p-8"
                            >
                                <h2 className="text-2xl font-bold mb-6">Question Breakdown</h2>
                                <div className="space-y-4">
                                    {selectedAttempt.questions_data.map((item, index) => (
                                        <div
                                            key={index}
                                            className={`p-4 rounded-lg border-2 ${
                                                item.isCorrect
                                                    ? 'bg-green-600/10 border-green-600/30'
                                                    : 'bg-red-600/10 border-red-600/30'
                                            }`}
                                        >
                                            <div className="flex items-start justify-between mb-2">
                                                <h3 className="font-semibold">Q{index + 1}: {item.question}</h3>
                                                <span className={`px-2 py-1 rounded text-xs font-bold ${
                                                    item.isCorrect ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
                                                }`}>
                                                    {item.isCorrect ? '✓ Correct' : '✗ Wrong'}
                                                </span>
                                            </div>
                                            
                                            {item.isTimeout && (
                                                <p className="text-sm text-yellow-400 mb-2">⏱️ Timed out</p>
                                            )}
                                            
                                            <div className="text-sm space-y-1">
                                                {item.userAnswer && (
                                                    <p className={item.isCorrect ? 'text-green-400' : 'text-red-400'}>
                                                        Your answer: {item.userAnswer}
                                                    </p>
                                                )}
                                                {!item.isCorrect && (
                                                    <p className="text-green-400">
                                                        Correct answer: {item.correctAnswer}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        )}
                    </motion.div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
