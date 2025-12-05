<?php

namespace App\Services;

use App\Models\Otp;
use App\Models\User;
use App\Mail\OtpMail;
use Illuminate\Support\Facades\Mail;
use Carbon\Carbon;

class OtpService
{
    public function generate(string $email, string $purpose, ?User $user = null): Otp
    {
        // Delete old unused OTPs for same email and purpose
        Otp::where('email', $email)
            ->where('purpose', $purpose)
            ->whereNull('used_at')
            ->delete();

        $code = str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT);
        $expiresAt = Carbon::now()->addMinutes(10);

        $otp = Otp::create([
            'user_id' => $user?->id,
            'email' => $email,
            'code' => $code,
            'purpose' => $purpose,
            'expires_at' => $expiresAt,
        ]);

        Mail::to($email)->send(new OtpMail($code, $purpose));

        return $otp;
    }

    public function verify(string $email, string $code, string $purpose): bool
    {
        $otp = Otp::where('email', $email)
            ->where('code', $code)
            ->where('purpose', $purpose)
            ->whereNull('used_at')
            ->first();

        if (!$otp || $otp->isExpired()) {
            return false;
        }

        $otp->markAsUsed();
        return true;
    }
}
