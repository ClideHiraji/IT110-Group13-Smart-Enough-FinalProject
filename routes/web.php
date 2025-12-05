<?php

use App\Http\Controllers\Auth\RegisterController;
use App\Http\Controllers\Auth\OtpVerificationController;
use App\Http\Controllers\Auth\ForgotPasswordController;
use App\Http\Controllers\TriviaController;
use App\Http\Controllers\FavoriteController;
use App\Http\Controllers\UserQuestionController;
use App\Http\Controllers\ProfileController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// Landing page
Route::get('/', function () {
    return Inertia::render('Welcome');
})->name('welcome');

// Custom Registration with OTP
Route::middleware('guest')->group(function () {
    Route::get('/register', [RegisterController::class, 'create'])->name('register');
    Route::post('/register', [RegisterController::class, 'store']);
    
    // OTP Verification
    Route::get('/verify-otp', [OtpVerificationController::class, 'show'])->name('otp.verify.show');
    Route::post('/verify-otp', [OtpVerificationController::class, 'verify'])->name('otp.verify');
    Route::post('/resend-otp', [OtpVerificationController::class, 'resend'])->name('otp.resend');
    
    // Forgot Password with OTP
    Route::get('/forgot-password', [ForgotPasswordController::class, 'create'])->name('password.request');
    Route::post('/forgot-password', [ForgotPasswordController::class, 'sendOtp'])->name('password.email');
    Route::get('/password-otp', [ForgotPasswordController::class, 'showOtpForm'])->name('password.otp.verify');
    Route::post('/password-otp', [ForgotPasswordController::class, 'verifyOtp'])->name('password.otp.check');
    Route::post('/password-otp/resend', [ForgotPasswordController::class, 'resendOtp'])->name('password.otp.resend');
    Route::get('/reset-password', [ForgotPasswordController::class, 'showResetForm'])->name('password.reset');
    Route::post('/reset-password', [ForgotPasswordController::class, 'reset'])->name('password.update');
});

// Authenticated routes
Route::middleware(['auth', 'verified'])->group(function () {
    // Trivia
    Route::get('/trivia', [TriviaController::class, 'index'])->name('trivia.index');
    Route::post('/trivia/generate', [TriviaController::class, 'generate'])->name('trivia.generate');
    Route::post('/trivia/save-attempt', [TriviaController::class, 'saveAttempt'])->name('trivia.save');
    Route::get('/history', [TriviaController::class, 'history'])->name('trivia.history');
    
    // Favorites Collection
    Route::get('/collection', [FavoriteController::class, 'index'])->name('favorites.index');
    Route::post('/collection', [FavoriteController::class, 'store'])->name('favorites.store');
    Route::patch('/collection/{favorite}/note', [FavoriteController::class, 'updateNote'])->name('favorites.note');
    Route::delete('/collection/{favorite}', [FavoriteController::class, 'destroy'])->name('favorites.destroy');
    
    // User Questions
    Route::get('/my-questions', [UserQuestionController::class, 'index'])->name('user-questions.index');
    Route::post('/my-questions', [UserQuestionController::class, 'store'])->name('user-questions.store');
    Route::patch('/my-questions/{userQuestion}', [UserQuestionController::class, 'update'])->name('user-questions.update');
    Route::delete('/my-questions/{userQuestion}', [UserQuestionController::class, 'destroy'])->name('user-questions.destroy');
    
    // Profile
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
    
    Route::get('/about', function () {
        return Inertia::render('AboutUs');
    })->name('about');

    // routes/web.php (inside auth group)
    Route::post('/trivia/clear-last', function () {
        session()->forget('last_trivia_result');
        return response()->json(['success' => true]);
    })->name('trivia.clear-last');

});



require __DIR__.'/auth.php';
