<?php

use App\Http\Controllers\ProfileController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\CompanyController;
use App\Http\Controllers\ChatbotController;
use App\Http\Controllers\FaqController;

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


//companies ar jonno koyekta routes

Route::middleware(['auth'])->group(function () {
   Route::resource('companies', CompanyController::class)
        ->only(['index', 'create', 'store', 'show']);



    //chatbot ar jonno koyekta routes
Route::resource('companies.chatbots', ChatbotController::class)
    ->only(['index', 'create', 'store']);


    //faq ar jonno koyekta routes
    Route::resource('companies.faqs', FaqController::class)
    ->only(['index', 'store', 'update', 'destroy']);


});
