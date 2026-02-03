<template>
  <div class="stats-page">
    <header class="page-header">
      <h1>Statistiques</h1>
      <p>Vue d'ensemble des performances du garage</p>
    </header>

    <div class="stats-grid mb-lg">
      <div class="stat-card highlight">
        <div class="stat-content">
          <div class="stat-value">{{ stats?.montant_total_formate || '0 Ar' }}</div>
          <div class="stat-label">Chiffre d'affaires total</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-content">
          <div class="stat-value">{{ stats?.nombre_clients || 0 }}</div>
          <div class="stat-label">Clients enregistrés</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-content">
          <div class="stat-value">{{ stats?.reparations?.total || 0 }}</div>
          <div class="stat-label">Réparations totales</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-content">
          <div class="stat-value">{{ stats?.reparations?.terminees || 0 }}</div>
          <div class="stat-label">Réparations terminées</div>
        </div>
      </div>
    </div>

    <div class="section-grid">
      <div class="card">
        <div class="card-header"><h3 class="card-title">Capacité actuelle</h3></div>
        <div class="capacity-visual">
          <div v-for="i in stats?.garage?.max_places || 2" :key="i" class="garage-slot" :class="{ occupied: i <= (stats?.garage?.max_places - stats?.garage?.places_restantes) }">
          </div>
        </div>
        <p class="text-center text-muted mt-md">{{ stats?.garage?.places_restantes || 2 }} / {{ stats?.garage?.max_places || 2 }} places disponibles</p>
      </div>

      <div class="card">
        <div class="card-header"><h3 class="card-title">Répartition des réparations</h3></div>
        <div class="stat-bars">
          <div class="stat-bar">
            <span class="bar-label">En attente</span>
            <div class="bar-container"><div class="bar bar-warning" :style="{ width: getPercent('en_attente') + '%' }"></div></div>
            <span class="bar-value">{{ stats?.reparations?.en_attente || 0 }}</span>
          </div>
          <div class="stat-bar">
            <span class="bar-label">En cours</span>
            <div class="bar-container"><div class="bar bar-primary" :style="{ width: getPercent('en_cours') + '%' }"></div></div>
            <span class="bar-value">{{ stats?.reparations?.en_cours || 0 }}</span>
          </div>
          <div class="stat-bar">
            <span class="bar-label">Terminées</span>
            <div class="bar-container"><div class="bar bar-success" :style="{ width: getPercent('terminees') + '%' }"></div></div>
            <span class="bar-value">{{ stats?.reparations?.terminees || 0 }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useGarageStore } from '@/stores/garage'
const garageStore = useGarageStore()
const stats = computed(() => garageStore.statistiques)

const getPercent = (type) => {
  const total = stats.value?.reparations?.total || 1
  const value = stats.value?.reparations?.[type] || 0
  return Math.round((value / total) * 100)
}

onMounted(() => garageStore.fetchStatistiques())
</script>

<style scoped>
.page-header { margin-bottom: var(--space-xl); }
.section-grid { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-lg); }
.capacity-visual { display: flex; gap: var(--space-lg); justify-content: center; padding: var(--space-xl); }
.garage-slot { width: 100px; height: 100px; border-radius: var(--border-radius); display: flex; align-items: center; justify-content: center; background: var(--bg-secondary); border: 2px dashed var(--border-color); }
.garage-slot.occupied { background: linear-gradient(135deg, rgba(59, 130, 246, 0.2), rgba(59, 130, 246, 0.1)); border: 2px solid var(--primary-500); }
.slot-icon { font-size: 2.5rem; }
.stat-bars { display: flex; flex-direction: column; gap: var(--space-md); padding: var(--space-md); }
.stat-bar { display: grid; grid-template-columns: 100px 1fr 40px; align-items: center; gap: var(--space-md); }
.bar-label { font-size: 0.875rem; color: var(--text-muted); }
.bar-container { height: 12px; background: var(--bg-secondary); border-radius: 6px; overflow: hidden; }
.bar { height: 100%; border-radius: 6px; transition: width 0.5s ease; }
.bar-warning { background: var(--warning-500); }
.bar-primary { background: var(--primary-500); }
.bar-success { background: var(--success-500); }
.bar-value { font-weight: 600; text-align: right; }
@media (max-width: 768px) { .section-grid { grid-template-columns: 1fr; } }
</style>
