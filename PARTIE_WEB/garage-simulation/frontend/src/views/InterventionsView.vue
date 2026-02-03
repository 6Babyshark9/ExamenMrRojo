<template>
  <div class="interventions-page">
    <header class="page-header flex justify-between items-center">
      <div>
        <h1>Interventions (TEST)</h1>
        <p>Gérez les types d'interventions du garage</p>
      </div>
      <button @click="openModal()" class="btn btn-primary">
        Nouvelle intervention
      </button>
    </header>

    <!-- Table -->
    <div class="card">
      <div v-if="garageStore.loading" class="flex justify-center" style="padding: 3rem;">
        <div class="spinner"></div>
      </div>

      <table v-else class="table">
        <thead>
          <tr>
            <th>Nom</th>
            <th>Description</th>
            <th>Prix</th>
            <th>Durée</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="intervention in garageStore.interventions" :key="intervention.id">
            <td>
              <strong>{{ intervention.nom }}</strong>
            </td>
            <td>{{ intervention.description || '-' }}</td>
            <td>
              <span class="badge badge-success">{{ formatPrice(intervention.prix) }}</span>
            </td>
            <td>{{ formatDuration(intervention.duree) }}</td>
            <td>
              <div class="flex gap-sm">
                <button @click="openModal(intervention)" class="btn btn-secondary btn-sm">
                  Modifier
                </button>
                <button @click="deleteItem(intervention.id)" class="btn btn-danger btn-sm">
                  Supprimer
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-if="!garageStore.loading && garageStore.interventions.length === 0" class="empty-state">
        <p>Aucune intervention enregistrée</p>
        <button @click="openModal()" class="btn btn-primary mt-md">
          Créer une intervention
        </button>
      </div>
    </div>

    <!-- Modal -->
    <Transition name="fade">
      <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
        <div class="modal glass">
          <div class="modal-header">
            <h3>{{ editingItem ? 'Modifier l\'intervention' : 'Nouvelle intervention' }}</h3>
            <button @click="closeModal" class="modal-close">✕</button>
          </div>

          <form @submit.prevent="saveItem" class="modal-body">
            <div class="form-group">
              <label class="form-label">Nom *</label>
              <input 
                v-model="form.nom" 
                type="text" 
                class="form-input" 
                placeholder="Ex: Vidange"
                required
              />
            </div>

            <div class="form-group">
              <label class="form-label">Description</label>
              <textarea 
                v-model="form.description" 
                class="form-input" 
                rows="3"
                placeholder="Description de l'intervention..."
              ></textarea>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Prix (Ar) *</label>
                <input 
                  v-model.number="form.prix" 
                  type="number" 
                  min="0"
                  class="form-input" 
                  placeholder="100000"
                  required
                />
              </div>

              <div class="form-group">
                <label class="form-label">Durée (minutes) *</label>
                <input 
                  v-model.number="durationMinutes" 
                  type="number" 
                  min="1"
                  class="form-input" 
                  placeholder="60"
                  required
                />
              </div>
            </div>

            <div class="modal-footer">
              <button type="button" @click="closeModal" class="btn btn-secondary">
                Annuler
              </button>
              <button type="submit" class="btn btn-primary" :disabled="saving">
                {{ saving ? 'Enregistrement...' : 'Enregistrer' }}
              </button>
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
const editingItem = ref(null)
const saving = ref(false)

const form = ref({
  nom: '',
  description: '',
  prix: 0,
  duree: 3600
})

const durationMinutes = computed({
  get: () => Math.round(form.value.duree / 60),
  set: (val) => { form.value.duree = val * 60 }
})

const formatPrice = (price) => {
  if (price === null || price === undefined) return '0 Ar'
  return new Intl.NumberFormat('fr-FR').format(price) + ' Ar'
}

const formatDuration = (seconds) => {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  if (hours > 0) return `${hours}h ${minutes}min`
  return `${minutes}min`
}

const openModal = (item = null) => {
  editingItem.value = item
  if (item) {
    form.value = { ...item }
  } else {
    form.value = { nom: '', description: '', prix: 0, duree: 3600 }
  }
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  editingItem.value = null
}

const saveItem = async () => {
  saving.value = true
  try {
    if (editingItem.value) {
      await garageStore.updateIntervention(editingItem.value.id, form.value)
    } else {
      await garageStore.createIntervention(form.value)
    }
    await garageStore.fetchInterventions()
    closeModal()
  } finally {
    saving.value = false
  }
}

const deleteItem = async (id) => {
  if (confirm('Êtes-vous sûr de vouloir supprimer cette intervention ?')) {
    await garageStore.deleteIntervention(id)
    await garageStore.fetchInterventions()
  }
}

onMounted(() => {
  garageStore.fetchInterventions()
})
</script>

<style scoped>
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

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-md);
}

/* Modal styles */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: var(--space-lg);
}

.modal {
  width: 100%;
  max-width: 500px;
  border-radius: var(--border-radius-lg);
  overflow: hidden;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-lg);
  border-bottom: 1px solid var(--border-color);
}

.modal-header h3 {
  margin: 0;
}

.modal-close {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: var(--text-muted);
  transition: color var(--transition);
}

.modal-close:hover {
  color: var(--text-primary);
}

.modal-body {
  padding: var(--space-lg);
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-md);
  padding-top: var(--space-lg);
  border-top: 1px solid var(--border-color);
  margin-top: var(--space-lg);
}
</style>
