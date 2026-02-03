<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Intervention extends Model
{
    use HasFactory;

    protected $fillable = [
        'nom',
        'description',
        'prix',
        'duree', // en secondes
    ];

    protected $casts = [
        'prix' => 'decimal:2',
        'duree' => 'integer',
    ];

    /**
     * Une intervention peut être associée à plusieurs réparations
     */
    public function reparations(): BelongsToMany
    {
        return $this->belongsToMany(Reparation::class, 'reparation_intervention')
            ->withTimestamps();
    }

    /**
     * Durée formatée en heures et minutes
     */
    public function getDureeFormateeAttribute(): string
    {
        $heures = floor($this->duree / 3600);
        $minutes = floor(($this->duree % 3600) / 60);
        
        if ($heures > 0) {
            return "{$heures}h {$minutes}min";
        }
        return "{$minutes}min";
    }

    /**
     * Prix formaté
     */
    public function getPrixFormateAttribute(): string
    {
        return number_format($this->prix, 0, '.', ' ') . ' Ar';
    }
}
