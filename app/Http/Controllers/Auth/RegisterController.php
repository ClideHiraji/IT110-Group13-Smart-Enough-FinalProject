<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\OtpService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Inertia\Inertia;

class RegisterController extends Controller
{
    public function __construct(
        private OtpService $otpService
    ) {}

    public function create()
    {
        return Inertia::render('Auth/Register');
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|lowercase|email|max:255|unique:users',
            'age' => 'required|integer|min:13|max:120',
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ]);

        // DON'T create user yet - store data in session
        session([
            'pending_registration' => [
                'name' => $request->name,
                'email' => $request->email,
                'age' => $request->age,
                'password' => Hash::make($request->password),
            ],
            'pending_verification_email' => $request->email,
        ]);

        // Generate and send OTP (without user)
        $this->otpService->generate($request->email, 'register', null);

        return redirect()->route('otp.verify.show')
            ->with('message', 'Registration successful! Check your email for verification code.');
    }
}
