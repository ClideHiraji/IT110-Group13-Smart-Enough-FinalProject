import { useEffect, useMemo } from 'react';
import { Head, useForm, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import ThreeBackground from '@/Components/ThreeBackground';

export default function ResetPassword({ email }) {
    const { errors, flash } = usePage().props;

    const { data, setData, post, processing, reset } = useForm({
        email: email || '',
        password: '',
        password_confirmation: '',
        old_password_hint: '', // optional hint for "same as old" check
    });

    useEffect(() => {
        return () => {
            reset('password', 'password_confirmation', 'old_password_hint');
        };
    }, []);

    // Simple strength estimator (client-side hint only)
    const passwordStrength = useMemo(() => {
        const pwd = data.password || '';
        let score = 0;
        if (pwd.length >= 8) score++;
        if (/[A-Z]/.test(pwd)) score++;
        if (/[a-z]/.test(pwd)) score++;
        if (/\d/.test(pwd)) score++;
        if (/[^A-Za-z0-9]/.test(pwd)) score++;
        if (pwd.length >= 12) score++;

        if (!pwd) return { label: '', color: '' };
        if (score <= 2) return { label: 'Weak', color: 'text-red-400' };
        if (score <= 4) return { label: 'Medium', color: 'text-yellow-400' };
        return { label: 'Strong', color: 'text-green-400' };
    }, [data.password]);

    const submit = (e) => {
        e.preventDefault();

        // Basic client-side checks
        if (data.password !== data.password_confirmation) {
            alert('Passwords do not match');
            return;
        }

        if ((data.password || '').length < 8) {
            alert('Password should be at least 8 characters.');
            return;
        }

        // If you captured an old_password_hint somewhere (e.g. last 2 chars),
        // you could compare; here we just warn if very simple repetition:
        if (data.old_password_hint && data.password.includes(data.old_password_hint)) {
            if (!confirm('Your new password looks similar to your old one. Continue?')) {
                return;
            }
        }

        post(route('password.update'), {
            onSuccess: () => {
                reset('password', 'password_confirmation');
            },
        });
    };

    return (
        <>
            <Head title="Reset Password" />
            <ThreeBackground />

            <div className="min-h-screen flex items-center justify-center px-4 relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full max-w-md"
                >
                    <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/10 p-8">
                        <div className="text-center mb-8">
                            <div className="text-6xl mb-4">🔑</div>
                            <h2 className="text-3xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent mb-2">
                                Reset Your Password
                            </h2>
                            <p className="text-gray-400">
                                Set a new password for{' '}
                                <span className="text-white font-semibold">
                                    {email || data.email || 'your account'}
                                </span>
                            </p>
                        </div>

                        {flash?.message && (
                            <div className="mb-4 p-3 bg-green-500/20 border border-green-500/50 rounded-lg text-green-400 text-sm">
                                {flash.message}
                            </div>
                        )}

                        <form onSubmit={submit} className="space-y-6">
                            {/* Email (locked to the one that requested reset) */}
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    name="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500"
                                    readOnly
                                />
                                {errors.email && (
                                    <p className="mt-1 text-sm text-red-400">{errors.email}</p>
                                )}
                            </div>

                            {/* New password */}
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">
                                    New Password
                                </label>
                                <input
                                    type="password"
                                    name="password"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:ring-2 focus:ring-indigo-500 text-white placeholder-gray-500"
                                    placeholder="Use at least 8 characters, mix of letters, numbers & symbols"
                                    required
                                    autoFocus
                                />
                                {passwordStrength.label && (
                                    <p className={`mt-1 text-xs ${passwordStrength.color}`}>
                                        Strength: {passwordStrength.label}
                                    </p>
                                )}
                                {errors.password && (
                                    <p className="mt-1 text-sm text-red-400">{errors.password}</p>
                                )}
                            </div>

                            {/* Confirm */}
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">
                                    Confirm Password
                                </label>
                                <input
                                    type="password"
                                    name="password_confirmation"
                                    value={data.password_confirmation}
                                    onChange={(e) => setData('password_confirmation', e.target.value)}
                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:ring-2 focus:ring-indigo-500 text-white placeholder-gray-500"
                                    placeholder="Re-type the new password"
                                    required
                                />
                                {errors.password_confirmation && (
                                    <p className="mt-1 text-sm text-red-400">
                                        {errors.password_confirmation}
                                    </p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all transform hover:scale-105 disabled:opacity-50"
                            >
                                {processing ? 'Resetting...' : 'Reset Password'}
                            </button>
                        </form>

                        <p className="mt-6 text-center text-xs text-gray-500">
                            Tip: Avoid reusing old passwords. Use a mix of upper/lowercase letters,
                            numbers, and symbols for a stronger password.
                        </p>
                    </div>
                </motion.div>
            </div>
        </>
    );
}
