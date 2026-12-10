<?php

use App\Http\Controllers\PublicChatbotController;
use Illuminate\Support\Facades\Route;

Route::prefix('chatbot/{publicId}')
    ->name('public.chatbot.')
    ->whereUuid('publicId')
    ->middleware('throttle:public-chatbot')
    ->group(function () {

        Route::get('/config', [
            PublicChatbotController::class,
            'config',
        ])->name('config');

        Route::get('/menu', [
            PublicChatbotController::class,
            'menu',
        ])->name('menu');

        Route::post('/select', [
            PublicChatbotController::class,
            'select',
        ])->name('select');

    });