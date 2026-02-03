<template>
  <div class="voitures-page">
    <header class="page-header flex justify-between items-center">
      <div><h1>Voitures</h1><p>Gérez les véhicules</p></div>
      <button @click="openModal()" class="btn btn-primary">Nouvelle voiture</button>
    </header>

    <div class="card">
      <table v-if="!garageStore.loading" class="table">
        <thead><tr><th>Véhicule</th><th>Immatriculation</th><th>Propriétaire</th><th>Année</th><th>Actions</th></tr></thead>
        <tbody>
          <tr v-for="v in garageStore.voituresCompletes" :key="v.id">
            <td><strong>{{ v.marque }} {{ v.modele }}</strong><br><small class="text-muted">{{ v.couleur }}</small></td>
            <td><span class="badge badge-primary">{{ v.immatriculation }}</span></td>
            <td>{{ v.client?.prenom }} {{ v.client?.nom }}</td>
            <td>{{ v.annee || '-' }}</td>
            <td>
              <button @click="openModal(v)" class="btn btn-secondary btn-sm">Modifier</button>
              <button @click="deleteItem(v.id)" class="btn btn-danger btn-sm">Supprimer</button>
            </td>
          </tr>
        </tbody>
      </table>
      <div v-if="garageStore.voitures.length === 0" class="empty-state"><p>Aucune voiture</p></div>
    </div>

    <Transition name="fade">
      <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
        <div class="modal glass">
          <div class="modal-header"><h3>{{ editingItem ? 'Modifier' : 'Nouvelle' }} voiture</h3><button @click="closeModal">✕</button></div>
          <form @submit.prevent="saveItem" class="modal-body">
            <div class="form-group"><label class="form-label">Client</label>
              <select v-model="form.client_id" class="form-input" required>
                <option value="">Sélectionner</option>
                <option v-for="c in garageStore.clients" :key="c.id" :value="c.id">{{ c.prenom }} {{ c.nom }}</option>
              </select>
            </div>
            <div class="form-row">
              <div class="form-group"><label class="form-label">Marque</label><input v-model="form.marque" class="form-input" required></div>
              <div class="form-group"><label class="form-label">Modèle</label><input v-model="form.modele" class="form-input" required></div>
            </div>
            <div class="form-row">
              <div class="form-group"><label class="form-label">Immatriculation</label><input v-model="form.immatriculation" class="form-input" required></div>
              <div class="form-group"><label class="form-label">Année</label><input v-model.number="form.annee" type="number" class="form-input"></div>
            </div>
            <div class="form-group"><label class="form-label">Couleur</label><input v-model="form.couleur" class="form-input"></div>
            <div class="modal-footer">
              <button type="button" @click="closeModal" class="btn btn-secondary">Annuler</button>
              <button type="submit" class="btn btn-primary">Enregistrer</button>
            </div>
          </form>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useGarageStore } from '@/stores/garage'
const garageStore = useGarageStore()

const showModal = ref(false)
const editingItem = ref(null)
const form = ref({ client_id: '', marque: '', modele: '', immatriculation: '', annee: null, couleur: '' })

const openModal = (item = null) => { editingItem.value = item; form.value = item ? {...item} : { client_id: '', marque: '', modele: '', immatriculation: '', annee: null, couleur: '' }; showModal.value = true }
const closeModal = () => { showModal.value = false; editingItem.value = null }
const saveItem = async () => {
  if (editingItem.value) await garageStore.updateVoiture(editingItem.value.id, form.value)
  else await garageStore.createVoiture(form.value)
  await garageStore.fetchVoitures(); closeModal()
}
const deleteItem = async (id) => { if(confirm('Supprimer?')) { await garageStore.deleteVoiture(id); await garageStore.fetchVoitures() }}

onMounted(() => { garageStore.fetchVoitures(); garageStore.fetchClients() })
</script>

<style scoped>
.page-header { margin-bottom: var(--space-xl); }
.form-row { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-md); }
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.7); display: flex; align-items: center; justify-content: center; z-index: 1000; }
.modal { width: 100%; max-width: 500px; border-radius: var(--border-radius-lg); }
.modal-header { display: flex; justify-content: space-between; padding: var(--space-lg); border-bottom: 1px solid var(--border-color); }
.modal-body { padding: var(--space-lg); }
.modal-footer { display: flex; justify-content: flex-end; gap: var(--space-md); margin-top: var(--space-lg); }
</style>
