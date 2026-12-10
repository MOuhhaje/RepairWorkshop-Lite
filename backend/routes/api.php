<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\ClientController;
use App\Http\Controllers\DeviceController;
use App\Http\Controllers\PartController;
use App\Http\Controllers\RepairController;
use Illuminate\Support\Facades\Route;

Route::get('/health', fn () => response()->json(['status' => 'ok', 'message' => 'API RepairWorkshop Lite disponible.']));

Route::middleware(['auth:sanctum', 'active'])->group(function () {
    Route::get('/user', [AuthController::class, 'user']);

    Route::get('/repairs', [RepairController::class, 'index']);
    Route::get('/repairs/{repair}', [RepairController::class, 'show']);
    Route::post('/repairs/{repair}/decision', [RepairController::class, 'decideQuote'])->middleware('role:client');

    Route::middleware('role:technicien')->group(function () {
        Route::post('/repairs/{repair}/diagnosis', [RepairController::class, 'diagnose']);
        Route::post('/repairs/{repair}/start', [RepairController::class, 'start']);
        Route::post('/repairs/{repair}/finish', [RepairController::class, 'finish']);
        Route::post('/repairs/{repair}/test', [RepairController::class, 'testResult']);
    });

    Route::middleware('role:gerant')->group(function () {
        Route::get('/technicians', [RepairController::class, 'technicians']);
        Route::post('/repairs', [RepairController::class, 'store']);
        Route::post('/repairs/{repair}/assign', [RepairController::class, 'assign']);
        Route::post('/repairs/{repair}/quote', [RepairController::class, 'submitQuote']);
        Route::post('/repairs/{repair}/pay', [RepairController::class, 'pay']);
        Route::post('/repairs/{repair}/close', [RepairController::class, 'close']);
        Route::get('/dashboard/access', fn () => response()->json(['allowed' => true]));
        Route::patch('/clients/{client}/status', [ClientController::class, 'status']);
        Route::apiResource('clients', ClientController::class)->except('destroy');
        Route::apiResource('devices', DeviceController::class);
        Route::apiResource('parts', PartController::class);
    });
});
