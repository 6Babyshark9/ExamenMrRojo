<template>
  <div class="dashboard">
    <header class="page-header">
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <div>
          <h1>Tableau de bord</h1>
          <p>Vue d'ensemble de l'activité du garage</p>
        </div>
        <button @click="lancerPeuplement" :disabled="seeding" class="btn btn-primary">
            {{ seeding ? 'Chargement...' : 'Initialiser la BDD (Firebase)' }}
        </button>
      </div>
    </header>

    <!-- Stats Grid -->
    <div class="stats-grid mb-lg">
      <div class="stat-card">
        <div class="stat-content">
          <div class="stat-value">{{ stats?.reparations?.en_attente || 0 }}</div>
          <div class="stat-label">En attente</div>
        </div>
        <div class="stat-badge badge-warning">En file</div>
      </div>

      <div class="stat-card">
        <div class="stat-content">
          <div class="stat-value">{{ stats?.reparations?.en_cours || 0 }}</div>
          <div class="stat-label">En cours</div>
        </div>
        <div class="stat-badge badge-primary">Actives</div>
      </div>

      <div class="stat-card">
        <div class="stat-content">
          <div class="stat-value">{{ stats?.reparations?.terminees || 0 }}</div>
          <div class="stat-label">Terminées</div>
        </div>
        <div class="stat-badge badge-success">Complétées</div>
      </div>

      <div class="stat-card highlight">
        <div class="stat-content">
          <div class="stat-value">{{ stats?.montant_total_formate || '0 Ar' }}</div>
          <div class="stat-label">Chiffre d'affaires</div>
        </div>
        <div class="stat-badge badge-success">Total</div>
      </div>
    </div>

    <!-- Garage Capacity Section -->
    <div class="section-grid">
      <div class="card capacity-card">
        <div class="card-header">
          <h3 class="card-title">Capacité du garage</h3>
          <span 
            class="badge" 
            :class="garageStore.garageStatus.peut_demarrer ? 'badge-success' : 'badge-danger'"
          >
            {{ garageStore.garageStatus.peut_demarrer ? 'Disponible' : 'Complet' }}
          </span>
        </div>
        
        <div class="capacity-visual">
          <div 
            v-for="i in garageStore.garageStatus.max_places" 
            :key="i"
            class="garage-slot"
            :class="{ occupied: i <= garageStore.placesOccupees }"
          >
            <span class="slot-label">
              {{ i <= garageStore.placesOccupees ? 'Occupée' : 'Libre' }}
            </span>
          </div>
        </div>

        <div class="capacity-info">
          <p>
            <strong>{{ garageStore.garageStatus.places_restantes }}</strong> place(s) sur 
            <strong>{{ garageStore.garageStatus.max_places }}</strong> disponible(s)
          </p>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Clients</h3>
          <router-link to="/clients" class="btn btn-secondary btn-sm">Voir tout</router-link>
        </div>
        <div class="stat-large">
          <span class="stat-number">{{ stats?.nombre_clients || 0 }}</span>
          <span class="stat-desc">clients enregistrés</span>
        </div>
      </div>
    </div>

    <!-- En cours Section -->
    <div class="card mt-lg">
      <div class="card-header">
        <h3 class="card-title">Réparations en cours</h3>
        <router-link to="/reparations" class="btn btn-primary btn-sm">
          Gérer les réparations
        </router-link>
      </div>

      <div v-if="garageStore.garageStatus.reparations_en_cours?.length > 0">
        <table class="table">
          <thead>
            <tr>
              <th>Voiture</th>
              <th>Client</th>
              <th>Description</th>
              <th>Début</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="rep in garageStore.garageStatus.reparations_en_cours" :key="rep.id">
              <td>
                <strong>{{ rep.voiture?.marque }} {{ rep.voiture?.modele }}</strong>
                <br>
                <small class="text-muted">{{ rep.voiture?.immatriculation }}</small>
              </td>
              <td>{{ rep.voiture?.client?.prenom }} {{ rep.voiture?.client?.nom }}</td>
              <td>{{ rep.description_panne }}</td>
              <td>{{ formatDate(rep.date_debut) }}</td>
              <td>
                <button 
                  @click="terminer(rep.id)" 
                  class="btn btn-success btn-sm"
                  :disabled="loading"
                >
                  Terminer ✓
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-else class="empty-state">
        <p>Aucune réparation en cours</p>
        <p class="text-muted">Les places du garage sont disponibles</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useGarageStore } from '@/stores/garage'
import { seedDatabase } from '@/firebase/seed'

const garageStore = useGarageStore()
const loading = ref(false)
const seeding = ref(false)

const stats = computed(() => garageStore.statistiques)

const formatDate = (date) => {
  if (!date) return '-'
  return new Date(date).toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const terminer = async (id) => {
  loading.value = true
  try {
    await garageStore.terminerReparation(id)
    await garageStore.fetchStatistiques()
  } finally {
    loading.value = false
  }
}

const lancerPeuplement = async () => {
    if(!confirm("Voulez-vous vraiment injecter des données de test dans Firebase ?")) return;
    
    seeding.value = true;
    try {
        const result = await seedDatabase();
        if(result.success) {
            alert(result.message);
            // Rafraichir les stats si nécessaire
            await garageStore.fetchStatistiques();
        } else {
            alert(result.message);
        }
    } catch (e) {
        alert("Erreur: " + e.message);
    } finally {
        seeding.value = false;
    }
}

onMounted(async () => {
  await Promise.all([
    garageStore.fetchGarageStatus(),
    garageStore.fetchStatistiques()
  ])
})
</script>

<style scoped>
.dashboard {
  max-width: 1400px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: var(--space-xl);
}

.page-header h1 {
  margin-bottom: var(--space-xs);
}

.page-header p {
  margin-bottom: 0;
  color: var(--text-muted);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-lg);
}

.stat-card {
  display: flex;
  align-items: flex-start;
  gap: var(--space-md);
  padding: var(--space-lg);
}

.stat-card.highlight {
  background: linear-gradient(135deg, var(--primary-900), var(--primary-800));
  border-color: var(--primary-700);
}

.stat-icon {
  font-size: 2.5rem;
}

.stat-content {
  flex: 1;
}

.stat-badge {
  align-self: flex-start;
}

.section-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: var(--space-lg);
}

.capacity-card {
  background: linear-gradient(135deg, var(--bg-card), var(--bg-secondary));
}

.capacity-visual {
  display: flex;
  gap: var(--space-lg);
  margin: var(--space-xl) 0;
}

.garage-slot {
  flex: 1;
  padding: var(--space-xl);
  border-radius: var(--border-radius);
  text-align: center;
  transition: all var(--transition);
  background: var(--bg-secondary);
  border: 2px dashed var(--border-color);
}

.garage-slot.occupied {
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.2), rgba(59, 130, 246, 0.1));
  border: 2px solid var(--primary-500);
  box-shadow: 0 0 20px rgba(59, 130, 246, 0.2);
}

.slot-icon {
  font-size: 3rem;
  margin-bottom: var(--space-sm);
}

.slot-label {
  display: block;
  font-weight: 500;
  color: var(--text-secondary);
}

.capacity-info {
  text-align: center;
  color: var(--text-muted);
}

.capacity-info strong {
  color: var(--primary-400);
}

.stat-large {
  text-align: center;
  padding: var(--space-xl);
}

.stat-number {
  display: block;
  font-size: 4rem;
  font-weight: 700;
  color: var(--primary-400);
  line-height: 1;
}

.stat-desc {
  color: var(--text-muted);
  margin-top: var(--space-sm);
}

@media (max-width: 1200px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .section-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .capacity-visual {
    flex-direction: column;
  }
}
</style>
