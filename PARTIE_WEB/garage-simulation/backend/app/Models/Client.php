<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Client extends Model
{
    use HasFactory;

    protected $fillable = [
        'nom',
        'prenom',
        'email',
        'telephone',
        'adresse',
    ];

    /**
     * Un client peut avoir plusieurs voitures
     */
    public function voitures(): HasMany
    {
        return $this->hasMany(Voiture::class);
    }

    /**
     * Récupérer toutes les réparations du client via ses voitures
     */
    public function reparations()
    {
        return Reparation::whereHas('voiture', function ($query) {
            $query->where('client_id', $this->id);
        });
    }

    /**
     * Nom complet du client
     */
    public function getNomCompletAttribute(): string
    {
        return "{$this->prenom} {$this->nom}";
    }
}
