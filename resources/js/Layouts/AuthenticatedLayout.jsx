import { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { motion, AnimatePresence } from 'framer-motion';
import ThreeBackground from '@/Components/ThreeBackground';

export default function AuthenticatedLayout({ children }) {
    const { auth } = usePage().props;
    const [showDropdown, setShowDropdown] = useState(false);

    return (
        <div className="min-h-screen bg-gray-950 text-white">
            <ThreeBackground />

            {/* Navbar */}
            <nav className="relative z-10 border-b border-white/10 bg-black/20 backdrop-blur-lg">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex h-16 items-center justify-between">
                        {/* Logo */}
                        <Link
                            href={route('trivia.index')}
                            className="text-2xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent"
                        >
                            Smart Enough?
                        </Link>

                        {/* Navigation Links */}
                        <div className="hidden md:flex items-center space-x-8">
                            <Link
                                href={route('trivia.index')}
                                className="text-gray-300 hover:text-white transition-colors"
                            >
                                Trivia
                            </Link>
                            <Link
                                href={route('favorites.index')}
                                className="text-gray-300 hover:text-white transition-colors"
                            >
                                My Collection
                            </Link>
                            <Link
                                href={route('user-questions.index')}
                                className="text-gray-300 hover:text-white transition-colors"
                            >
                                My Questions
                            </Link>
                            <Link
                                href={route('trivia.history')}
                                className="text-gray-300 hover:text-white transition-colors"
                            >
                                History
                            </Link>
                            <Link
                                href={route('about')}
                                className="text-gray-300 hover:text-white transition-colors"
                            >
                                About Us
                            </Link>
                        </div>

                        {/* User Dropdown */}
                        <div className="relative">
                            <button
                                onClick={() => setShowDropdown(!showDropdown)}
                                className="flex items-center space-x-3 rounded-full bg-white/10 px-4 py-2 hover:bg-white/20 transition-colors"
                            >
                                <div className="h-8 w-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center font-bold">
                                    {auth.user.name.charAt(0).toUpperCase()}
                                </div>
                                <span className="hidden md:block">{auth.user.name}</span>
                            </button>

                            <AnimatePresence>
                                {showDropdown && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        className="absolute right-0 mt-2 w-48 rounded-lg bg-gray-900 border border-white/10 shadow-xl"
                                    >
                                        <Link
                                            href={route('profile.edit')}
                                            className="block px-4 py-2 hover:bg-white/10 rounded-t-lg"
                                        >
                                            Profile
                                        </Link>
                                        <Link
                                            href={route('trivia.history')}
                                            className="block px-4 py-2 hover:bg-white/10"
                                        >
                                            History
                                        </Link>
                                        <Link
                                            href={route('logout')}
                                            method="post"
                                            as="button"
                                            className="block w-full text-left px-4 py-2 hover:bg-white/10 rounded-b-lg text-red-400"
                                        >
                                            Logout
                                        </Link>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <main className="relative z-0">
                {children}
            </main>
        </div>
    );
}
