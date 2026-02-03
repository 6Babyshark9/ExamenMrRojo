<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Voiture extends Model
{
    use HasFactory;

    protected $fillable = [
        'client_id',
        'marque',
        'modele',
        'immatriculation',
        'annee',
        'couleur',
    ];

    /**
     * Une voiture appartient à un client
     */
    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    /**
     * Une voiture peut avoir plusieurs réparations
     */
    public function reparations(): HasMany
    {
        return $this->hasMany(Reparation::class);
    }

    /**
     * Vérifie si la voiture a une réparation en cours
     */
    public function hasReparationEnCours(): bool
    {
        return $this->reparations()->where('statut', 'en_cours')->exists();
    }

    /**
     * Description complète de la voiture
     */
    public function getDescriptionAttribute(): string
    {
        return "{$this->marque} {$this->modele} ({$this->immatriculation})";
    }
}
