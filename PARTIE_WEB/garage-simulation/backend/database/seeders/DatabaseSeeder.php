<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Client;
use App\Models\Voiture;
use App\Models\Intervention;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Créer un utilisateur admin
        User::create([
            'name' => 'Admin Garage',
            'email' => 'admin@garage.com',
            'password' => Hash::make('password'),
            'role' => 'admin',
        ]);

        // Créer un utilisateur standard
        User::create([
            'name' => 'User Test',
            'email' => 'user@garage.com',
            'password' => Hash::make('password'),
            'role' => 'user',
        ]);

        // Créer des interventions de base
        $interventions = [
            ['nom' => 'Vidange', 'description' => 'Vidange huile moteur complète', 'prix' => 100000, 'duree' => 3600],
            ['nom' => 'Changement plaquettes de frein', 'description' => 'Remplacement des plaquettes avant', 'prix' => 150000, 'duree' => 5400],
            ['nom' => 'Changement pneus', 'description' => 'Remplacement de 4 pneus', 'prix' => 800000, 'duree' => 7200],
            ['nom' => 'Révision complète', 'description' => 'Révision des 50000 km', 'prix' => 250000, 'duree' => 10800],
            ['nom' => 'Diagnostic électronique', 'description' => 'Lecture des codes erreurs', 'prix' => 50000, 'duree' => 1800],
            ['nom' => 'Changement courroie distribution', 'description' => 'Kit distribution complet', 'prix' => 1200000, 'duree' => 14400],
            ['nom' => 'Climatisation', 'description' => 'Recharge et contrôle climatisation', 'prix' => 100000, 'duree' => 2700],
            ['nom' => 'Batterie', 'description' => 'Remplacement batterie', 'prix' => 250000, 'duree' => 1200],
        ];

        foreach ($interventions as $intervention) {
            Intervention::create($intervention);
        }

        // Créer des clients de test
        $clients = [
            ['nom' => 'Dupont', 'prenom' => 'Jean', 'email' => 'jean.dupont@email.com', 'telephone' => '0601020304'],
            ['nom' => 'Martin', 'prenom' => 'Marie', 'email' => 'marie.martin@email.com', 'telephone' => '0602030405'],
            ['nom' => 'Bernard', 'prenom' => 'Pierre', 'email' => 'pierre.bernard@email.com', 'telephone' => '0603040506'],
        ];

        foreach ($clients as $clientData) {
            $client = Client::create($clientData);

            // Créer une voiture pour chaque client
            Voiture::create([
                'client_id' => $client->id,
                'marque' => ['Renault', 'Peugeot', 'Citroen'][array_rand(['Renault', 'Peugeot', 'Citroen'])],
                'modele' => ['Clio', '308', 'C3'][array_rand(['Clio', '308', 'C3'])],
                'immatriculation' => strtoupper(substr(md5(rand()), 0, 2)) . '-' . rand(100, 999) . '-' . strtoupper(substr(md5(rand()), 0, 2)),
                'annee' => rand(2015, 2024),
                'couleur' => ['Noir', 'Blanc', 'Gris', 'Bleu', 'Rouge'][array_rand(['Noir', 'Blanc', 'Gris', 'Bleu', 'Rouge'])],
            ]);
        }
    }
}
