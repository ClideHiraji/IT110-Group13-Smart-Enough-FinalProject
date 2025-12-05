<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\OtpService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Inertia\Inertia;

class ForgotPasswordController extends Controller
{
    public function __construct(
        private OtpService $otpService
    ) {}

    public function create()
    {
        return Inertia::render('Auth/ForgotPassword');
    }

    public function sendOtp(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
        ]);

        $user = User::where('email', $request->email)->first();

        if (!$user) {
            return back()->withErrors(['email' => 'No account found with this email.']);
        }

        // Generate OTP
        $this->otpService->generate($request->email, 'password_reset', $user);

        session(['password_reset_email' => $request->email]);

        return redirect()->route('password.otp.verify')
            ->with('message', 'Verification code sent to your email!');
    }

    public function showOtpForm()
    {
        $email = session('password_reset_email');

        if (!$email) {
            return redirect()->route('password.request');
        }

        return Inertia::render('Auth/VerifyPasswordOtp', [
            'email' => $email,
        ]);
    }

    public function verifyOtp(Request $request)
    {
        $request->validate([
            'code' => 'required|string|size:6',
        ]);

        $email = session('password_reset_email');

        if (!$email) {
            return back()->withErrors(['code' => 'Session expired.']);
        }

        if (!$this->otpService->verify($email, $request->code, 'password_reset')) {
            return back()->withErrors(['code' => 'Invalid or expired code.']);
        }

        session(['password_reset_verified' => true]);

        return redirect()->route('password.reset')
            ->with('message', 'Code verified! Enter your new password.');
    }

    public function showResetForm()
    {
        if (!session('password_reset_verified')) {
            return redirect()->route('password.request');
        }

        return Inertia::render('Auth/ResetPassword', [
            'email' => session('password_reset_email'),
        ]);
    }

    public function reset(Request $request)
    {
        $request->validate([
            'email' => ['required', 'email', 'exists:users,email'],
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ]);

        $user = User::where('email', $request->email)->first();

        if (! $user) {
            return back()->withErrors(['email' => 'User not found.']);
        }

        // Optionally, prevent exact reuse (server-side)
        if (Hash::check($request->password, $user->password)) {
            return back()->withErrors(['password' => 'New password must be different from the old one.']);
        }

        $user->update([
            'password' => Hash::make($request->password),
        ]);

        session()->forget(['password_reset_email', 'password_reset_verified']);

        return redirect()->route('login')->with('message', 'Password reset successfully. Please log in.');
    }

    public function resendOtp(Request $request)
    {
        $email = session('password_reset_email');

        if (!$email) {
            return back()->withErrors(['email' => 'No password reset request found.']);
        }

        $this->otpService->generate($email, 'password_reset', null);

        return back()->with('message', 'A new reset code has been sent.');
    }
}
