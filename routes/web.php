<?php

use App\Http\Controllers\ChatbotController;
use App\Http\Controllers\ChatbotPreviewController;
use App\Http\Controllers\CompanyController;
use App\Http\Controllers\FaqController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\PublicChatbotController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

Route::get('/dashboard', function () {
    return Inertia::render('Dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';

// companies ar jonno koyekta routes

Route::middleware(['auth'])->group(function () {
    Route::resource('companies', CompanyController::class)
        ->only(['index', 'create', 'store', 'show']);

    // chatbot ar jonno koyekta routes
    Route::resource('companies.chatbots', ChatbotController::class)
        ->only(['index', 'create', 'store']);

    // faq ar jonno koyekta routes
    Route::resource('companies.faqs', FaqController::class)
        ->only(['index', 'store', 'update', 'destroy']);

    // chatbot preview ar jonno koyekta routes
    Route::prefix('companies/{company}/chatbot/preview')
        ->name('companies.chatbot.preview.')
        ->group(function () {

            Route::get('/', [
                ChatbotPreviewController::class,
                'index',
            ])->name('index');

            Route::get('/menu', [
                ChatbotPreviewController::class,
                'menu',
            ])->name('menu');

            Route::post('/select', [
                ChatbotPreviewController::class,
                'select',
            ])->name('select');

        });

    // chatbot edit ar jonno koyekta routes

    Route::get(
        '/companies/{company}/chatbot/edit',
        [ChatbotController::class, 'edit']
    )->name('companies.chatbots.edit');

    Route::put(
        '/companies/{company}/chatbot',
        [ChatbotController::class, 'update']
    )->name('companies.chatbots.update');

    Route::patch(
        '/companies/{company}/chatbot/publish',
        [ChatbotController::class, 'publish']
    )->name('companies.chatbots.publish');

    Route::patch(
        '/companies/{company}/chatbot/unpublish',
        [ChatbotController::class, 'unpublish']
    )->name('companies.chatbots.unpublish');

    Route::get(
        '/companies/{company}/chatbot/integration',
        [ChatbotController::class, 'integration']
    )->name('companies.chatbots.integration');

});

// public chatbot ar jonno koyekta routes
Route::get(
    '/widget/{publicId}',
    [PublicChatbotController::class, 'embed']
)
    ->whereUuid('publicId')
    ->middleware('throttle:public-chatbot')
    ->name('public.chatbot.embed');
    