<template>
  <div class="reparations-page">
    <header class="page-header flex justify-between items-center">
      <div>
        <h1>Réparations</h1>
        <p>Gérez les réparations du garage</p>
      </div>
      <button @click="openModal()" class="btn btn-primary">Nouvelle</button>
    </header>

    <div v-if="!garageStore.garageStatus.peut_demarrer" class="alert alert-warning mb-lg">
      Garage complet ! Maximum 2 réparations simultanées.
    </div>

    <div class="filters card mb-lg">
      <div class="filters-row">
        <button 
          v-for="s in statuses" :key="s.value"
          @click="currentFilter = s.value"
          class="filter-btn" :class="{ active: currentFilter === s.value }">
          {{ s.label }} ({{ getCount(s.value) }})
        </button>
      </div>
    </div>

    <div class="card">
      <table v-if="!garageStore.loading" class="table">
        <thead>
          <tr><th>Voiture</th><th>Client</th><th>Panne</th><th>Statut</th><th>Actions</th></tr>
        </thead>
        <tbody>
          <tr v-for="rep in filteredReparations" :key="rep.id">
            <td><strong>{{ rep.voiture?.marque }} {{ rep.voiture?.modele }}</strong></td>
            <td>{{ rep.voiture?.client?.prenom }} {{ rep.voiture?.client?.nom }}</td>
            <td>{{ rep.description_panne }}</td>
            <td><span class="status-dot" :class="rep.status"></span> {{ formatStatus(rep.status) }}</td>
            <td>
              <button v-if="rep.status === 'en_attente'" @click="demarrer(rep.id)" 
                class="btn btn-primary btn-sm" :disabled="!garageStore.garageStatus.peut_demarrer">Démarrer</button>
              <button v-if="rep.status === 'en_cours'" @click="terminer(rep.id)" class="btn btn-success btn-sm">Terminer</button>
              <button v-if="rep.status !== 'en_cours'" @click="deleteItem(rep.id)" class="btn btn-danger btn-sm">Supprimer</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <Transition name="fade">
      <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
        <div class="modal glass">
          <div class="modal-header"><h3>Nouvelle réparation</h3><button @click="closeModal">✕</button></div>
          <form @submit.prevent="saveItem" class="modal-body">
            <div class="form-group">
              <label class="form-label">Voiture</label>
              <select v-model="form.voiture_id" class="form-input" required>
                <option value="">Sélectionner</option>
                <option v-for="v in garageStore.voitures" :key="v.id" :value="v.id">
                  {{ v.marque }} {{ v.modele }} - {{ v.immatriculation }}
                </option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Description</label>
              <textarea v-model="form.description_panne" class="form-input" required></textarea>
            </div>
            <div class="modal-footer">
              <button type="button" @click="closeModal" class="btn btn-secondary">Annuler</button>
              <button type="submit" class="btn btn-primary">Créer</button>
            </div>
          </form>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useGarageStore } from '@/stores/garage'
const garageStore = useGarageStore()

const showModal = ref(false)
const currentFilter = ref('all')
const statuses = [{ value: 'all', label: 'Toutes' },{ value: 'en_attente', label: 'En attente' },{ value: 'en_cours', label: 'En cours' },{ value: 'terminee', label: 'Terminées' }]
const form = ref({ voiture_id: '', description_panne: '', intervention_ids: [] })

const filteredReparations = computed(() => currentFilter.value === 'all' ? garageStore.reparationsCompletes : garageStore.reparationsCompletes.filter(r => r.status === currentFilter.value))
const getCount = (s) => s === 'all' ? garageStore.reparations.length : garageStore.reparations.filter(r => r.status === s).length

const formatStatus = (status) => {
    const map = {
        'en_attente': 'En attente',
        'en_cours': 'En cours',
        'terminee': 'Terminée'
    }
    return map[status] || status
}

const openModal = () => { form.value = { voiture_id: '', description_panne: '', intervention_ids: [] }; showModal.value = true }
const closeModal = () => showModal.value = false
const saveItem = async () => { await garageStore.createReparation(form.value); await garageStore.fetchReparations(); closeModal() }
const demarrer = async (id) => { await garageStore.demarrerReparation(id); await garageStore.fetchReparations() }
const terminer = async (id) => { await garageStore.terminerReparation(id); await garageStore.fetchReparations() }
const deleteItem = async (id) => { if(confirm('Supprimer?')) { await garageStore.deleteReparation(id); await garageStore.fetchReparations() } }

onMounted(() => { garageStore.fetchReparations(); garageStore.fetchVoitures(); garageStore.fetchClients(); garageStore.fetchGarageStatus() })
</script>

<style scoped>
.page-header { margin-bottom: var(--space-xl); }
.filters { padding: var(--space-md); }
.filters-row { display: flex; gap: var(--space-sm); flex-wrap: wrap; }
.filter-btn { padding: var(--space-sm) var(--space-md); background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: var(--border-radius-sm); color: var(--text-secondary); cursor: pointer; }
.filter-btn.active { background: var(--primary-500); color: white; }
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.7); display: flex; align-items: center; justify-content: center; z-index: 1000; }
.modal { width: 100%; max-width: 500px; border-radius: var(--border-radius-lg); }
.modal-header { display: flex; justify-content: space-between; padding: var(--space-lg); border-bottom: 1px solid var(--border-color); }
.modal-body { padding: var(--space-lg); }
.modal-footer { display: flex; justify-content: flex-end; gap: var(--space-md); margin-top: var(--space-lg); }
</style>
