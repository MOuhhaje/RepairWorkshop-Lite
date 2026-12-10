<?php

use Illuminate\Support\Facades\Route;

Route::get('/health', fn () => response()->json(['status' => 'ok', 'message' => 'API RepairWorkshop Lite disponible.']));
