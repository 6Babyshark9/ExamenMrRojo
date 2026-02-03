<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Client;
use App\Models\Reparation;
use Illuminate\Http\Request;

class StatistiqueController extends Controller
{
    /**
     * Récupérer les statistiques du garage
     * 
     * GET /api/statistiques
     */
    public function index()
    {
        // Montant total des interventions terminées
        $montantTotal = Reparation::terminees()
            ->sum('montant_total');

        // Nombre total de clients
        $nombreClients = Client::count();

        // Statistiques détaillées
        $stats = [
            'montant_total_interventions' => $montantTotal,
            'montant_total_formate' => number_format($montantTotal, 0, '.', ' ') . ' Ar',
            'nombre_clients' => $nombreClients,
            'reparations' => [
                'en_attente' => Reparation::enAttente()->count(),
                'en_cours' => Reparation::enCours()->count(),
                'terminees' => Reparation::terminees()->count(),
                'total' => Reparation::count(),
            ],
            'garage' => [
                'places_restantes' => Reparation::placesRestantes(),
                'max_places' => Reparation::MAX_REPARATIONS_EN_COURS,
            ],
        ];

        return $this->success($stats);
    }

    /**
     * Statistiques des réparations par période
     * 
     * GET /api/statistiques/periode
     */
    public function parPeriode(Request $request)
    {
        $request->validate([
            'date_debut' => 'nullable|date',
            'date_fin' => 'nullable|date|after_or_equal:date_debut',
        ]);

        $query = Reparation::terminees();

        if ($request->has('date_debut')) {
            $query->where('date_fin', '>=', $request->date_debut);
        }

        if ($request->has('date_fin')) {
            $query->where('date_fin', '<=', $request->date_fin);
        }

        $stats = [
            'nombre_reparations' => $query->count(),
            'montant_total' => $query->sum('montant_total'),
            'reparations' => $query->with('voiture.client')->get(),
        ];

        return $this->success($stats);
    }
}
