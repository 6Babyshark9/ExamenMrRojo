<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Voiture;
use Illuminate\Http\Request;

class VoitureController extends Controller
{
    /**
     * Liste toutes les voitures
     * 
     * GET /api/voitures
     */
    public function index(Request $request)
    {
        $query = Voiture::with('client');

        // Filtrer par client
        if ($request->has('client_id')) {
            $query->where('client_id', $request->client_id);
        }

        // Recherche par marque, modèle ou immatriculation
        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('marque', 'ilike', "%{$search}%")
                  ->orWhere('modele', 'ilike', "%{$search}%")
                  ->orWhere('immatriculation', 'ilike', "%{$search}%");
            });
        }

        $voitures = $query->orderBy('created_at', 'desc')->paginate(15);

        return $this->success($voitures);
    }

    /**
     * Créer une nouvelle voiture
     * 
     * POST /api/voitures
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'client_id' => 'required|exists:clients,id',
            'marque' => 'required|string|max:100',
            'modele' => 'required|string|max:100',
            'immatriculation' => 'required|string|max:20|unique:voitures,immatriculation',
            'annee' => 'nullable|integer|min:1900|max:' . (date('Y') + 1),
            'couleur' => 'nullable|string|max:50',
        ]);

        $voiture = Voiture::create($validated);
        $voiture->load('client');

        return $this->success($voiture, 'Voiture créée avec succès', 201);
    }

    /**
     * Afficher une voiture spécifique
     * 
     * GET /api/voitures/{id}
     */
    public function show(Voiture $voiture)
    {
        $voiture->load(['client', 'reparations.interventions']);

        return $this->success($voiture);
    }

    /**
     * Mettre à jour une voiture
     * 
     * PUT /api/voitures/{id}
     */
    public function update(Request $request, Voiture $voiture)
    {
        $validated = $request->validate([
            'client_id' => 'sometimes|required|exists:clients,id',
            'marque' => 'sometimes|required|string|max:100',
            'modele' => 'sometimes|required|string|max:100',
            'immatriculation' => 'sometimes|required|string|max:20|unique:voitures,immatriculation,' . $voiture->id,
            'annee' => 'nullable|integer|min:1900|max:' . (date('Y') + 1),
            'couleur' => 'nullable|string|max:50',
        ]);

        $voiture->update($validated);
        $voiture->load('client');

        return $this->success($voiture, 'Voiture mise à jour avec succès');
    }

    /**
     * Supprimer une voiture
     * 
     * DELETE /api/voitures/{id}
     */
    public function destroy(Voiture $voiture)
    {
        $voiture->delete();

        return $this->success(null, 'Voiture supprimée avec succès');
    }
}
