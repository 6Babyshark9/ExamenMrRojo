<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Reparation;
use App\Exceptions\GaragePleinException;
use Illuminate\Http\Request;

class ReparationController extends Controller
{
    /**
     * Liste toutes les réparations
     * 
     * GET /api/reparations
     */
    public function index(Request $request)
    {
        $query = Reparation::with(['voiture.client', 'interventions']);

        // Filtrer par statut
        if ($request->has('statut')) {
            $query->where('statut', $request->statut);
        }

        // Filtrer par voiture
        if ($request->has('voiture_id')) {
            $query->where('voiture_id', $request->voiture_id);
        }

        $reparations = $query->orderBy('created_at', 'desc')->paginate(15);

        return $this->success($reparations);
    }

    /**
     * Créer une nouvelle réparation (déclaration de panne)
     * 
     * POST /api/reparations
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'voiture_id' => 'required|exists:voitures,id',
            'description_panne' => 'required|string|max:1000',
            'intervention_ids' => 'nullable|array',
            'intervention_ids.*' => 'exists:interventions,id',
        ]);

        $reparation = Reparation::create([
            'voiture_id' => $validated['voiture_id'],
            'description_panne' => $validated['description_panne'],
            'statut' => Reparation::STATUT_EN_ATTENTE,
        ]);

        // Attacher les interventions si fournies
        if (!empty($validated['intervention_ids'])) {
            $reparation->interventions()->attach($validated['intervention_ids']);
        }

        $reparation->load(['voiture.client', 'interventions']);

        return $this->success($reparation, 'Réparation créée avec succès', 201);
    }

    /**
     * Afficher une réparation spécifique
     * 
     * GET /api/reparations/{id}
     */
    public function show(Reparation $reparation)
    {
        $reparation->load(['voiture.client', 'interventions']);

        return $this->success([
            'reparation' => $reparation,
            'duree_totale' => $reparation->duree_totale,
            'duree_formatee' => $reparation->duree_formatee,
        ]);
    }

    /**
     * Mettre à jour une réparation
     * 
     * PUT /api/reparations/{id}
     */
    public function update(Request $request, Reparation $reparation)
    {
        // Ne pas permettre la modification si terminée
        if ($reparation->statut === Reparation::STATUT_TERMINEE) {
            return $this->error('Une réparation terminée ne peut pas être modifiée.', 422);
        }

        $validated = $request->validate([
            'description_panne' => 'sometimes|required|string|max:1000',
            'intervention_ids' => 'nullable|array',
            'intervention_ids.*' => 'exists:interventions,id',
        ]);

        if (isset($validated['description_panne'])) {
            $reparation->description_panne = $validated['description_panne'];
            $reparation->save();
        }

        if (isset($validated['intervention_ids'])) {
            $reparation->interventions()->sync($validated['intervention_ids']);
        }

        $reparation->load(['voiture.client', 'interventions']);

        return $this->success($reparation, 'Réparation mise à jour avec succès');
    }

    /**
     * Supprimer une réparation
     * 
     * DELETE /api/reparations/{id}
     */
    public function destroy(Reparation $reparation)
    {
        if ($reparation->statut === Reparation::STATUT_EN_COURS) {
            return $this->error('Impossible de supprimer une réparation en cours.', 422);
        }

        $reparation->delete();

        return $this->success(null, 'Réparation supprimée avec succès');
    }

    /**
     * Démarrer une réparation
     * 
     * POST /api/reparations/{id}/demarrer
     */
    public function demarrer(Reparation $reparation)
    {
        if ($reparation->statut !== Reparation::STATUT_EN_ATTENTE) {
            return $this->error('Seules les réparations en attente peuvent être démarrées.', 422);
        }

        try {
            $reparation->demarrer();
            $reparation->load(['voiture.client', 'interventions']);

            return $this->success([
                'reparation' => $reparation,
                'places_restantes' => Reparation::placesRestantes(),
            ], 'Réparation démarrée avec succès');

        } catch (GaragePleinException $e) {
            return $this->error($e->getMessage(), 422);
        }
    }

    /**
     * Terminer une réparation
     * 
     * POST /api/reparations/{id}/terminer
     */
    public function terminer(Reparation $reparation)
    {
        if ($reparation->statut !== Reparation::STATUT_EN_COURS) {
            return $this->error('Seules les réparations en cours peuvent être terminées.', 422);
        }

        $reparation->terminer();
        $reparation->load(['voiture.client', 'interventions']);

        return $this->success([
            'reparation' => $reparation,
            'places_restantes' => Reparation::placesRestantes(),
        ], 'Réparation terminée avec succès');
    }

    /**
     * Statut du garage (places disponibles)
     * 
     * GET /api/reparations/garage-status
     */
    public function garageStatus()
    {
        return $this->success([
            'places_restantes' => Reparation::placesRestantes(),
            'max_places' => Reparation::MAX_REPARATIONS_EN_COURS,
            'peut_demarrer' => Reparation::peutDemarrerReparation(),
            'reparations_en_cours' => Reparation::enCours()
                ->with('voiture.client')
                ->get(),
        ]);
    }

    /**
     * Suivi public d'une réparation par immatriculation
     * 
     * GET /api/suivi/{immatriculation}
     */
    public function suivi($immatriculation)
    {
        $reparations = Reparation::whereHas('voiture', function ($query) use ($immatriculation) {
            $query->where('immatriculation', $immatriculation);
        })
        ->with(['voiture.client', 'interventions'])
        ->orderBy('created_at', 'desc')
        ->get();

        if ($reparations->isEmpty()) {
            return $this->error('Aucune réparation trouvée pour cette immatriculation.', 404);
        }

        return $this->success($reparations);
    }
}
