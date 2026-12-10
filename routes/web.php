<?php

use App\Http\Controllers\LoginController;
use App\Http\Controllers\MetricaController;
use App\Http\Controllers\SesioController;
use App\Http\Controllers\UsuarioController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth'])->group(function () {
    Route::get('/', function () {
        return view('welcome');
    })->name('welcome');
});

Route::get('/login', [LoginController::class, 'showLoginForm'])->name('login');
Route::post('/login', [LoginController::class, 'login'])->name('login.submit');
Route::post('logout', [LoginController::class, 'logout'])->name('logout');

Route::get('/games/osoDancer/{nivel}', function ($nivel) {
    return view('games.osoDancer', compact('nivel'));
})->name('games.osoDancer');

Route::get('/games/GuitarherOso/{nivel}', function ($nivel) {
    return view('games.GuitarherOso', compact('nivel'));
})->name('games.GuitarherOso');

Route::get('/games/GeOsometryDash/{nivel}', function ($nivel) {
    return view('games.GeOsometryDash', compact('nivel'));
})->name('games.GeOsometryDash');

Route::get('/tabla', function () {
    return redirect()->route('metricas.index');
});

Route::resource('usuari', UsuarioController::class);
Route::resource('sesio', SesioController::class);
Route::post('/metricas/analizar', [MetricaController::class, 'analizar'])->name('metricas.analizar');
Route::resource('metricas', MetricaController::class);
