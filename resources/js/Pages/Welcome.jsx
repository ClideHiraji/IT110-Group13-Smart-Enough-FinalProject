import { Head, Link } from '@inertiajs/react';

export default function Welcome({ auth }) {
    return (
        <>
            <Head title="Welcome" />
            
            <div className="min-h-screen bg-gray-950 text-white">
                {/* Simple static background - NO THREE.JS */}
                <div className="fixed inset-0 -z-10 bg-gradient-to-br from-indigo-950 via-purple-950 to-black"></div>

                {/* Navbar - HIGHEST z-index */}
                <nav className="relative z-50 border-b border-white/10 bg-black/50 backdrop-blur-lg">
                    <div className="mx-auto max-w-7xl px-4 py-4">
                        <div className="flex items-center justify-between">
                            <a href="/" className="text-2xl font-bold text-indigo-400">
                                Smart Enough?
                            </a>

                            <div className="flex items-center gap-4">
                                {auth?.user ? (
                                    <a
                                        href="/trivia"
                                        className="px-6 py-2 bg-indigo-600 rounded-lg font-semibold hover:bg-indigo-700"
                                    >
                                        Dashboard
                                    </a>
                                ) : (
                                    <>
                                        <a
                                            href="/login"
                                            className="px-6 py-2 text-gray-300 hover:text-white font-semibold"
                                        >
                                            Log in
                                        </a>
                                        <a
                                            href="/register"
                                            className="px-6 py-2 bg-indigo-600 rounded-lg font-semibold hover:bg-indigo-700"
                                        >
                                            Sign Up
                                        </a>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </nav>

                {/* Content */}
                <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-4">
                    <div className="text-center max-w-4xl">
                        <h1 className="text-7xl font-bold mb-6 text-indigo-400">
                            Smart Enough?
                        </h1>
                        <p className="text-xl text-gray-300 mb-12">
                            Test your knowledge with customizable trivia questions.
                        </p>

                        <div className="flex gap-4 justify-center">
                            {auth?.user ? (
                                <a
                                    href="/trivia"
                                    className="px-8 py-3 bg-indigo-600 rounded-lg font-semibold hover:bg-indigo-700 cursor-pointer"
                                >
                                    Start Playing
                                </a>
                            ) : (
                                <>
                                    <a
                                        href="/register"
                                        className="px-8 py-3 bg-indigo-600 rounded-lg font-semibold hover:bg-indigo-700 cursor-pointer"
                                    >
                                        Get Started
                                    </a>
                                    <a
                                        href="/login"
                                        className="px-8 py-3 bg-white/10 rounded-lg font-semibold hover:bg-white/20 cursor-pointer"
                                    >
                                        Sign In
                                    </a>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
