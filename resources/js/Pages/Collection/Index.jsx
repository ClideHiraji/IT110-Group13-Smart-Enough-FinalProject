import { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { motion } from 'framer-motion';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function CollectionIndex({ favorites }) {
    const [editingNote, setEditingNote] = useState(null);
    const [noteText, setNoteText] = useState('');
    const [filters, setFilters] = useState({
        difficulty: '',
        category: '',
        search: '',
    });

    const updateNote = async (favoriteId) => {
        try {
            const response = await fetch(route('favorites.note', favoriteId), {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                },
                body: JSON.stringify({ note: noteText }),
            });

            if (response.ok) {
                setEditingNote(null);
                router.reload({ only: ['favorites'] });
            }
        } catch (error) {
            console.error('Error updating note:', error);
        }
    };

    const removeFavorite = async (favoriteId) => {
        if (!confirm('Remove this question from your collection?')) return;

        try {
            const response = await fetch(route('favorites.destroy', favoriteId), {
                method: 'DELETE',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                },
            });

            if (response.ok) {
                router.reload({ only: ['favorites'] });
            }
        } catch (error) {
            console.error('Error removing favorite:', error);
        }
    };

    const applyFilters = () => {
        router.get(route('favorites.index'), filters, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    return (
        <AuthenticatedLayout>
            <Head title="My Collection" />

            <div className="min-h-screen py-12 px-4">
                <div className="max-w-6xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <h1 className="text-4xl font-bold mb-8 bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                            My Collection
                        </h1>

                        {/* Filters */}
                        <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-white/10 p-6 mb-8">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <input
                                    type="text"
                                    placeholder="Search questions..."
                                    value={filters.search}
                                    onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                                    onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                                    className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500"
                                />

                                <select
                                    value={filters.difficulty}
                                    onChange={(e) => setFilters({ ...filters, difficulty: e.target.value })}
                                    className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white"
                                >
                                    <option value="">All Difficulties</option>
                                    <option value="easy">Easy</option>
                                    <option value="medium">Medium</option>
                                    <option value="hard">Hard</option>
                                </select>

                                <button
                                    onClick={applyFilters}
                                    className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg font-semibold hover:from-indigo-700 hover:to-purple-700"
                                >
                                    Apply Filters
                                </button>
                            </div>
                        </div>

                        {/* Favorites Grid */}
                        {favorites.data.length === 0 ? (
                            <div className="text-center py-16 bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-white/10">
                                <div className="text-6xl mb-4">📚</div>
                                <h3 className="text-2xl font-bold mb-2 text-gray-300">No favorites yet</h3>
                                <p className="text-gray-500">Start adding questions to your collection!</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {favorites.data.map((favorite) => (
                                    <motion.div
                                        key={favorite.id}
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        className="bg-gray-900/50 backdrop-blur-xl rounded-xl border border-white/10 p-6"
                                    >
                                        {/* Question Header */}
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="flex gap-2">
                                                <span className={`px-2 py-1 rounded text-xs font-semibold ${
                                                    favorite.difficulty === 'easy' ? 'bg-green-600/20 text-green-400' :
                                                    favorite.difficulty === 'medium' ? 'bg-yellow-600/20 text-yellow-400' :
                                                    'bg-red-600/20 text-red-400'
                                                }`}>
                                                    {favorite.difficulty}
                                                </span>
                                                <span className="px-2 py-1 bg-indigo-600/20 text-indigo-400 rounded text-xs font-semibold">
                                                    {favorite.type}
                                                </span>
                                            </div>
                                            <button
                                                onClick={() => removeFavorite(favorite.id)}
                                                className="text-red-400 hover:text-red-300"
                                            >
                                                ✕
                                            </button>
                                        </div>

                                        {/* Category */}
                                        <p className="text-sm text-gray-400 mb-2">{favorite.category}</p>

                                        {/* Question */}
                                        <h3 className="text-lg font-semibold mb-4">{favorite.question_text}</h3>

                                        {/* Answer */}
                                        <div className="mb-4 p-3 bg-green-600/20 border border-green-600/30 rounded-lg">
                                            <p className="text-sm text-gray-400 mb-1">Correct Answer:</p>
                                            <p className="text-green-400 font-semibold">{favorite.correct_answer}</p>
                                        </div>

                                        {/* Note Section */}
                                        <div>
                                            {editingNote === favorite.id ? (
                                                <div>
                                                    <textarea
                                                        value={noteText}
                                                        onChange={(e) => setNoteText(e.target.value)}
                                                        placeholder="Add your notes..."
                                                        className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 mb-2"
                                                        rows="3"
                                                    />
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => updateNote(favorite.id)}
                                                            className="px-4 py-2 bg-indigo-600 rounded-lg text-sm font-semibold hover:bg-indigo-700"
                                                        >
                                                            Save
                                                        </button>
                                                        <button
                                                            onClick={() => setEditingNote(null)}
                                                            className="px-4 py-2 bg-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-600"
                                                        >
                                                            Cancel
                                                        </button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div>
                                                    {favorite.note ? (
                                                        <div className="p-3 bg-white/5 rounded-lg mb-2">
                                                            <p className="text-sm text-gray-300">{favorite.note}</p>
                                                        </div>
                                                    ) : (
                                                        <p className="text-sm text-gray-500 mb-2">No notes yet</p>
                                                    )}
                                                    <button
                                                        onClick={() => {
                                                            setEditingNote(favorite.id);
                                                            setNoteText(favorite.note || '');
                                                        }}
                                                        className="text-sm text-indigo-400 hover:text-indigo-300"
                                                    >
                                                        {favorite.note ? 'Edit Note' : 'Add Note'}
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        )}

                        {/* Pagination */}
                        {favorites.links && favorites.links.length > 3 && (
                            <div className="mt-8 flex justify-center gap-2">
                                {favorites.links.map((link, index) => (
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
