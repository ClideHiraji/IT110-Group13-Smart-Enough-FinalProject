import { Head } from '@inertiajs/react';
import { motion } from 'framer-motion';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function AboutUs({ auth }) {
    const Layout = auth?.user ? AuthenticatedLayout : ({ children }) => (
        <div className="min-h-screen bg-gray-950 text-white">
            <div className="fixed inset-0 -z-10 bg-gradient-to-br from-indigo-950 via-purple-950 to-black"></div>
            {children}
        </div>
    );

    return (
        <Layout>
            <Head title="About Us" />

            <div className="min-h-screen py-12 px-4">
                <div className="max-w-4xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <h1 className="text-5xl font-bold mb-8 text-center bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                            About Smart Enough?
                        </h1>

                        <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-white/10 p-8 mb-8">
                            <h2 className="text-2xl font-bold mb-4 text-indigo-400">Our Mission</h2>
                            <p className="text-gray-300 mb-4">
                                Smart Enough? is an interactive trivia platform designed to challenge and enhance your knowledge 
                                across various topics. We believe learning should be fun, engaging, and accessible to everyone.
                            </p>
                        </div>

                        <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-white/10 p-8 mb-8">
                            <h2 className="text-2xl font-bold mb-4 text-indigo-400">Features</h2>
                            <ul className="space-y-3 text-gray-300">
                                <li className="flex items-start">
                                    <span className="text-2xl mr-3">🎯</span>
                                    <div>
                                        <strong>Customizable Trivia:</strong> Choose your difficulty, category, and question type
                                    </div>
                                </li>
                                <li className="flex items-start">
                                    <span className="text-2xl mr-3">⏱️</span>
                                    <div>
                                        <strong>Timed Challenges:</strong> Test your knowledge against the clock
                                    </div>
                                </li>
                                <li className="flex items-start">
                                    <span className="text-2xl mr-3">📚</span>
                                    <div>
                                        <strong>Save Favorites:</strong> Build your personal collection of questions
                                    </div>
                                </li>
                                <li className="flex items-start">
                                    <span className="text-2xl mr-3">✏️</span>
                                    <div>
                                        <strong>Create Questions:</strong> Contribute your own trivia questions
                                    </div>
                                </li>
                                <li className="flex items-start">
                                    <span className="text-2xl mr-3">📊</span>
                                    <div>
                                        <strong>Track Progress:</strong> View your history and performance
                                    </div>
                                </li>
                            </ul>
                        </div>

                        <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-white/10 p-8 mb-8">
                            <h2 className="text-2xl font-bold mb-4 text-indigo-400">Contact Us</h2>
                            <div className="space-y-4 text-gray-300">
                                <p>
                                    <strong>Email:</strong> <a href="mailto:support@smartenough.com" className="text-indigo-400 hover:text-indigo-300">support@smartenough.com</a>
                                </p>
                                <p>
                                    <strong>GitHub:</strong> <a href="https://github.com/yourusername/smart-enough" className="text-indigo-400 hover:text-indigo-300" target="_blank" rel="noopener noreferrer">View Project</a>
                                </p>
                                <p className="mt-6 text-sm text-gray-500">
                                    Questions powered by <a href="https://opentdb.com" className="text-indigo-400 hover:text-indigo-300" target="_blank" rel="noopener noreferrer">Open Trivia Database</a>
                                </p>
                            </div>
                        </div>

                        <div className="text-center">
                            <p className="text-gray-500 text-sm">
                                © {new Date().getFullYear()} Smart Enough? All rights reserved.
                            </p>
                        </div>
                    </motion.div>
                </div>
            </div>
        </Layout>
    );
}
