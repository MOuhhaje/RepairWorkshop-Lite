<?php

use App\Http\Controllers\AuthController;
use Illuminate\Support\Facades\Route;

Route::get('/health', fn () => response()->json(['status' => 'ok', 'message' => 'API RepairWorkshop Lite disponible.']));

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', [AuthController::class, 'user']);

    // Vérification des droits avant l'implémentation des indicateurs.
    Route::get('/dashboard/access', fn () => response()->json(['allowed' => true]))
        ->middleware('role:gerant');
});
