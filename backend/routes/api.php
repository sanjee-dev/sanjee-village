<?php

use App\Http\Controllers\PortfolioApiController;
use Illuminate\Support\Facades\Route;

Route::get('/portfolio', [PortfolioApiController::class, 'index']);
Route::get('/portfolio/resume', [PortfolioApiController::class, 'downloadResume']);
Route::get('/portfolio/projects/{slug}', [PortfolioApiController::class, 'project']);
Route::get('/portfolio/notes/{slug}', [PortfolioApiController::class, 'note']);
Route::post('/contact', [PortfolioApiController::class, 'contact']);
