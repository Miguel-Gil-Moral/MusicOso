<?php

use App\Http\Controllers\LoginController;
use App\Http\Controllers\MetricaController;
<<<<<<< HEAD
=======
use App\Http\Controllers\SesioController;
>>>>>>> 742e762bb0adb20587e0d09e119cc68daefdeb4e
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

Route::get('/tabla', function () {
    return view('metricas');
})->name('tabla');

Route::get('/tabla', [MetricaController::class, 'index'])->name('tabla');

Route::view('/games/osoDancer', 'games.osoDancer')->name('games.osoDancer');
Route::view('/games/GuitarherOso', 'games.GuitarherOso')->name('games.GuitarherOso');
Route::view('/games/GeOsometryDash', 'games.GeOsometryDash')->name('games.GeOsometryDash');

Route::resource('usuari', UsuarioController::class);
<<<<<<< HEAD

Route::post('metricas', [MetricaController::class, 'store'])
    ->middleware('auth')
    ->name('metricas.store');
=======
Route::resource('sesio', SesioController::class);
Route::resource('metricas', MetricaController::class);
>>>>>>> 742e762bb0adb20587e0d09e119cc68daefdeb4e
