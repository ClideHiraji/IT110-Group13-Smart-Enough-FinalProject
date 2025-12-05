<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\OtpService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class OtpVerificationController extends Controller
{
    public function __construct(
        private OtpService $otpService
    ) {}

    public function show(): Response
    {
        $email = session('pending_verification_email');

        if (!$email) {
            return redirect()->route('register')
                ->withErrors(['email' => 'No pending verification found.']);
        }

        return Inertia::render('Auth/VerifyOtp', [
            'email' => $email,
        ]);
    }

    public function verify(Request $request)
    {
        $request->validate([
            'code' => 'required|string|size:6',
        ]);

        $email = session('pending_verification_email');
        $registration = session('pending_registration');

        if (!$email || !$registration) {
            return back()->withErrors(['code' => 'Session expired. Please register again.']);
        }

        if (!$this->otpService->verify($email, $request->code, 'register')) {
            return back()->withErrors(['code' => 'Invalid or expired verification code.']);
        }

        $user = User::create([
            'name' => $registration['name'],
            'email' => $registration['email'],
            'age' => $registration['age'],
            'password' => $registration['password'],
            'email_verified_at' => now(),
        ]);

        Auth::login($user);

        session()->forget(['pending_verification_email', 'pending_registration']);

        return redirect()->route('trivia.index')
            ->with('message', 'Email verified successfully!');
    }

    public function resend(Request $request)
    {
        $email = session('pending_verification_email');

        if (!$email) {
            return back()->withErrors(['email' => 'No pending verification found.']);
        }

        $this->otpService->generate($email, 'register', null);

        return back()->with('message', 'A new verification code has been sent.');
    }
}
