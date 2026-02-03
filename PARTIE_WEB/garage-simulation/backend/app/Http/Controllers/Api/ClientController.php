<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Client;
use Illuminate\Http\Request;

class ClientController extends Controller
{
    /**
     * Liste tous les clients
     * 
     * GET /api/clients
     */
    public function index(Request $request)
    {
        $query = Client::with('voitures');

        // Recherche par nom ou email
        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('nom', 'ilike', "%{$search}%")
                  ->orWhere('prenom', 'ilike', "%{$search}%")
                  ->orWhere('email', 'ilike', "%{$search}%");
            });
        }

        $clients = $query->orderBy('created_at', 'desc')->paginate(15);

        return $this->success($clients);
    }

    /**
     * Créer un nouveau client
     * 
     * POST /api/clients
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'nom' => 'required|string|max:255',
            'prenom' => 'required|string|max:255',
            'email' => 'required|email|unique:clients,email',
            'telephone' => 'nullable|string|max:20',
            'adresse' => 'nullable|string|max:500',
        ]);

        $client = Client::create($validated);

        return $this->success($client, 'Client créé avec succès', 201);
    }

    /**
     * Afficher un client spécifique
     * 
     * GET /api/clients/{id}
     */
    public function show(Client $client)
    {
        $client->load('voitures.reparations');

        return $this->success($client);
    }

    /**
     * Mettre à jour un client
     * 
     * PUT /api/clients/{id}
     */
    public function update(Request $request, Client $client)
    {
        $validated = $request->validate([
            'nom' => 'sometimes|required|string|max:255',
            'prenom' => 'sometimes|required|string|max:255',
            'email' => 'sometimes|required|email|unique:clients,email,' . $client->id,
            'telephone' => 'nullable|string|max:20',
            'adresse' => 'nullable|string|max:500',
        ]);

        $client->update($validated);

        return $this->success($client, 'Client mis à jour avec succès');
    }

    /**
     * Supprimer un client
     * 
     * DELETE /api/clients/{id}
     */
    public function destroy(Client $client)
    {
        $client->delete();

        return $this->success(null, 'Client supprimé avec succès');
    }
}
