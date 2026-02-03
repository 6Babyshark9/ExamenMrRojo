<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Intervention;
use Illuminate\Http\Request;

class InterventionController extends Controller
{
    /**
     * Liste toutes les interventions
     * 
     * GET /api/interventions
     */
    public function index(Request $request)
    {
        $query = Intervention::query();

        // Recherche par nom
        if ($request->has('search')) {
            $query->where('nom', 'ilike', "%{$request->search}%");
        }

        // Tri
        $sortBy = $request->get('sort_by', 'nom');
        $sortOrder = $request->get('sort_order', 'asc');
        $query->orderBy($sortBy, $sortOrder);

        $interventions = $query->paginate(15);

        return $this->success($interventions);
    }

    /**
     * Créer une nouvelle intervention
     * 
     * POST /api/interventions
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'nom' => 'required|string|max:255',
            'description' => 'nullable|string|max:1000',
            'prix' => 'required|numeric|min:0',
            'duree' => 'required|integer|min:60', // Minimum 1 minute
        ]);

        $intervention = Intervention::create($validated);

        return $this->success($intervention, 'Intervention créée avec succès', 201);
    }

    /**
     * Afficher une intervention spécifique
     * 
     * GET /api/interventions/{id}
     */
    public function show(Intervention $intervention)
    {
        return $this->success($intervention);
    }

    /**
     * Mettre à jour une intervention
     * 
     * PUT /api/interventions/{id}
     */
    public function update(Request $request, Intervention $intervention)
    {
        $validated = $request->validate([
            'nom' => 'sometimes|required|string|max:255',
            'description' => 'nullable|string|max:1000',
            'prix' => 'sometimes|required|numeric|min:0',
            'duree' => 'sometimes|required|integer|min:60',
        ]);

        $intervention->update($validated);

        return $this->success($intervention, 'Intervention mise à jour avec succès');
    }

    /**
     * Supprimer une intervention
     * 
     * DELETE /api/interventions/{id}
     */
    public function destroy(Intervention $intervention)
    {
        // Vérifier si l'intervention est utilisée dans des réparations
        if ($intervention->reparations()->exists()) {
            return $this->error(
                'Cette intervention ne peut pas être supprimée car elle est utilisée dans des réparations.',
                422
            );
        }

        $intervention->delete();

        return $this->success(null, 'Intervention supprimée avec succès');
    }
}
