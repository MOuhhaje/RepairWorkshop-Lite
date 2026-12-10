<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\ClientController;
use App\Http\Controllers\DeviceController;
use App\Http\Controllers\PartController;
use Illuminate\Support\Facades\Route;

Route::get('/health', fn () => response()->json(['status' => 'ok', 'message' => 'API RepairWorkshop Lite disponible.']));

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', [AuthController::class, 'user']);

    Route::middleware('role:gerant')->group(function () {
        Route::get('/dashboard/access', fn () => response()->json(['allowed' => true]));
        Route::apiResource('clients', ClientController::class)->except('destroy');
        Route::apiResource('devices', DeviceController::class);
        Route::apiResource('parts', PartController::class);
    });
});
