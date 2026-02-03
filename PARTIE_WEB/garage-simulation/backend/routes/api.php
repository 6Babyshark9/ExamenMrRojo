<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ClientController;
use App\Http\Controllers\Api\VoitureController;
use App\Http\Controllers\Api\InterventionController;
use App\Http\Controllers\Api\ReparationController;
use App\Http\Controllers\Api\StatistiqueController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// Routes publiques
Route::post('/login', [AuthController::class, 'login']);
Route::post('/register', [AuthController::class, 'register']);

// Route pour le statut du garage (accessible publiquement)
Route::get('/garage-status', [ReparationController::class, 'garageStatus']);
Route::get('/suivi/{immatriculation}', [ReparationController::class, 'suivi']);

// Routes protégées par authentification
Route::middleware('auth:sanctum')->group(function () {
    // Authentification
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);

    // CRUD Clients
    Route::apiResource('clients', ClientController::class);

    // CRUD Voitures
    Route::apiResource('voitures', VoitureController::class);

    // CRUD Interventions
    Route::apiResource('interventions', InterventionController::class);

    // CRUD Réparations + Actions spéciales
    Route::apiResource('reparations', ReparationController::class);
    Route::post('/reparations/{reparation}/demarrer', [ReparationController::class, 'demarrer']);
    Route::post('/reparations/{reparation}/terminer', [ReparationController::class, 'terminer']);

    // Statistiques
    Route::get('/statistiques', [StatistiqueController::class, 'index']);
    Route::get('/statistiques/periode', [StatistiqueController::class, 'parPeriode']);
});
