<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use App\Exceptions\GaragePleinException;

class Reparation extends Model
{
    use HasFactory;

    const STATUT_EN_ATTENTE = 'en_attente';
    const STATUT_EN_COURS = 'en_cours';
    const STATUT_TERMINEE = 'terminee';

    const MAX_REPARATIONS_EN_COURS = 2;

    protected $fillable = [
        'voiture_id',
        'description_panne',
        'statut',
        'date_debut',
        'date_fin',
        'montant_total',
    ];

    protected $casts = [
        'date_debut' => 'datetime',
        'date_fin' => 'datetime',
        'montant_total' => 'decimal:2',
    ];

    protected $attributes = [
        'statut' => self::STATUT_EN_ATTENTE,
        'montant_total' => 0,
    ];

    /**
     * Une réparation appartient à une voiture
     */
    public function voiture(): BelongsTo
    {
        return $this->belongsTo(Voiture::class);
    }

    /**
     * Une réparation peut avoir plusieurs interventions
     */
    public function interventions(): BelongsToMany
    {
        return $this->belongsToMany(Intervention::class, 'reparation_intervention')
            ->withTimestamps();
    }

    /**
     * Scope pour les réparations en cours
     */
    public function scopeEnCours($query)
    {
        return $query->where('statut', self::STATUT_EN_COURS);
    }

    /**
     * Scope pour les réparations en attente
     */
    public function scopeEnAttente($query)
    {
        return $query->where('statut', self::STATUT_EN_ATTENTE);
    }

    /**
     * Scope pour les réparations terminées
     */
    public function scopeTerminees($query)
    {
        return $query->where('statut', self::STATUT_TERMINEE);
    }

    /**
     * Vérifie si le garage peut accepter une nouvelle réparation
     */
    public static function peutDemarrerReparation(): bool
    {
        return self::enCours()->count() < self::MAX_REPARATIONS_EN_COURS;
    }

    /**
     * Nombre de places restantes dans le garage
     */
    public static function placesRestantes(): int
    {
        return self::MAX_REPARATIONS_EN_COURS - self::enCours()->count();
    }

    /**
     * Démarre la réparation si possible
     * 
     * @throws GaragePleinException
     */
    public function demarrer(): void
    {
        if (!self::peutDemarrerReparation()) {
            throw new GaragePleinException('Le garage est plein. Maximum 2 réparations simultanées autorisées.');
        }

        $this->statut = self::STATUT_EN_COURS;
        $this->date_debut = now();
        $this->save();
    }

    /**
     * Termine la réparation
     */
    public function terminer(): void
    {
        $this->statut = self::STATUT_TERMINEE;
        $this->date_fin = now();
        $this->calculerMontantTotal();
        $this->save();
    }

    /**
     * Calcule le montant total de la réparation
     */
    public function calculerMontantTotal(): void
    {
        $this->montant_total = $this->interventions->sum('prix');
    }

    /**
     * Durée totale estimée en secondes
     */
    public function getDureeTotaleAttribute(): int
    {
        return $this->interventions->sum('duree');
    }

    /**
     * Durée formatée
     */
    public function getDureeFormateeAttribute(): string
    {
        $duree = $this->duree_totale;
        $heures = floor($duree / 3600);
        $minutes = floor(($duree % 3600) / 60);
        
        if ($heures > 0) {
            return "{$heures}h {$minutes}min";
        }
        return "{$minutes}min";
    }
}
