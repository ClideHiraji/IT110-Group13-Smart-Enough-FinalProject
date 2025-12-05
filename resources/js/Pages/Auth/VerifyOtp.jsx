import { useState, useRef, useEffect } from 'react';
import { Head, useForm, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import ThreeBackground from '@/Components/ThreeBackground';

export default function VerifyOtp({ email }) {
    const { flash, errors } = usePage().props;

    // Local 6-digit UI state
    const [codeDigits, setCodeDigits] = useState(['', '', '', '', '', '']);
    const inputRefs = useRef([]);

    // Inertia form state – this is what actually gets sent to Laravel
    const { data, setData, post, processing } = useForm({
        code: '',
    });

    // Resend cooldown
    const [cooldown, setCooldown] = useState(0);

    useEffect(() => {
        inputRefs.current[0]?.focus();
    }, []);

    // Cooldown timer
    useEffect(() => {
        if (cooldown <= 0) return;
        const id = setInterval(() => {
            setCooldown(prev => (prev <= 1 ? 0 : prev - 1));
        }, 1000);
        return () => clearInterval(id);
    }, [cooldown]);

    const handleChange = (index, value) => {
        if (value && !/^\d$/.test(value)) return;

        const next = [...codeDigits];
        next[index] = value;
        setCodeDigits(next);

        const full = next.join('');
        setData('code', full); // IMPORTANT: keep form data in sync

        if (value && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyDown = (index, e) => {
        if (e.key === 'Backspace' && !codeDigits[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handlePaste = (e) => {
        e.preventDefault();
        const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
        const arr = pasted.split('');
        while (arr.length < 6) arr.push('');
        setCodeDigits(arr);
        setData('code', pasted);
        const nextIndex = Math.min(pasted.length, 5);
        inputRefs.current[nextIndex]?.focus();
    };

    const submit = (e) => {
        e.preventDefault();

        if (data.code.length !== 6) {
            alert('Please enter all 6 digits');
            return;
        }

        post(route('otp.verify'), {
            onError: () => {
                setCodeDigits(['', '', '', '', '', '']);
                setData('code', '');
                inputRefs.current[0]?.focus();
            },
        });
    };

    const resend = () => {
        if (cooldown > 0) return;

        post(route('otp.resend'), {
            preserveScroll: true,
            onSuccess: () => {
                setCodeDigits(['', '', '', '', '', '']);
                setData('code', '');
                inputRefs.current[0]?.focus();
                setCooldown(60); // 60s cooldown
            },
        });
    };

    return (
        <>
            <Head title="Verify Email" />
            <ThreeBackground />

            <div className="min-h-screen flex items-center justify-center px-4 relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full max-w-md"
                >
                    <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/10 p-8">
                        <div className="text-center mb-8">
                            <div className="text-6xl mb-4">📧</div>
                            <h2 className="text-3xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent mb-2">
                                Verify Your Email
                            </h2>
                            <p className="text-gray-400">
                                We sent a code to <span className="text-white font-semibold">{email}</span>
                            </p>
                        </div>

                        {flash?.message && (
                            <div className="mb-4 p-3 bg-green-500/20 border border-green-500/50 rounded-lg text-green-400 text-sm">
                                {flash.message}
                            </div>
                        )}

                        {errors?.code && (
                            <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-400 text-sm">
                                {errors.code}
                            </div>
                        )}

                        <form onSubmit={submit}>
                            <div className="flex gap-2 justify-center mb-6" onPaste={handlePaste}>
                                {codeDigits.map((digit, index) => (
                                    <input
                                        key={index}
                                        ref={el => (inputRefs.current[index] = el)}
                                        type="text"
                                        inputMode="numeric"
                                        maxLength={1}
                                        value={digit}
                                        onChange={e => handleChange(index, e.target.value)}
                                        onKeyDown={e => handleKeyDown(index, e)}
                                        className="w-12 h-14 text-center text-2xl font-bold bg-white/5 border border-white/10 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-white"
                                        autoComplete="one-time-code"
                                    />
                                ))}
                            </div>

                            <p className="text-center text-gray-400 text-sm mb-6">
                                Code: {data.code || '______'}
                            </p>

                            <button
                                type="submit"
                                disabled={processing || data.code.length !== 6}
                                className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all transform hover:scale-105 disabled:opacity-50 mb-4"
                            >
                                {processing ? 'Verifying...' : 'Verify Email'}
                            </button>

                            <button
                                type="button" // IMPORTANT: not submit
                                onClick={resend}
                                disabled={processing || cooldown > 0}
                                className="w-full py-2 text-indigo-400 hover:text-indigo-300 font-semibold disabled:opacity-50"
                            >
                                {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend Code'}
                            </button>
                        </form>

                        <p className="mt-6 text-center text-sm text-gray-500">
                            Didn't receive the email? Check your spam folder.
                        </p>
                    </div>
                </motion.div>
            </div>
        </>
    );
}
