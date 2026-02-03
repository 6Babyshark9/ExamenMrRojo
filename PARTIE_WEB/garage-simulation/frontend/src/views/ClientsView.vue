<template>
  <div class="clients-page">
    <header class="page-header flex justify-between items-center">
      <div><h1>Clients</h1><p>Gérez vos clients</p></div>
      <button @click="openModal()" class="btn btn-primary">Nouveau client</button>
    </header>

    <div class="card">
      <table v-if="!garageStore.loading" class="table">
        <thead><tr><th>Nom</th><th>Email</th><th>Téléphone</th><th>Voitures</th><th>Actions</th></tr></thead>
        <tbody>
          <tr v-for="client in garageStore.clients" :key="client.id">
            <td><strong>{{ client.prenom }} {{ client.nom }}</strong></td>
            <td>{{ client.email }}</td>
            <td>{{ client.telephone || '-' }}</td>
            <td><span class="badge badge-primary">{{ client.voitures?.length || 0 }}</span></td>
            <td>
              <button @click="openModal(client)" class="btn btn-secondary btn-sm">Modifier</button>
              <button @click="deleteItem(client.id)" class="btn btn-danger btn-sm">Supprimer</button>
            </td>
          </tr>
        </tbody>
      </table>
      <div v-if="garageStore.clients.length === 0" class="empty-state">
        <p>Aucun client</p>
      </div>
    </div>

    <Transition name="fade">
      <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
        <div class="modal glass">
          <div class="modal-header"><h3>{{ editingItem ? 'Modifier' : 'Nouveau' }} client</h3><button @click="closeModal">✕</button></div>
          <form @submit.prevent="saveItem" class="modal-body">
            <div class="form-row">
              <div class="form-group"><label class="form-label">Prénom</label><input v-model="form.prenom" class="form-input" required></div>
              <div class="form-group"><label class="form-label">Nom</label><input v-model="form.nom" class="form-input" required></div>
            </div>
            <div class="form-group"><label class="form-label">Email</label><input v-model="form.email" type="email" class="form-input" required></div>
            <div class="form-group"><label class="form-label">Téléphone</label><input v-model="form.telephone" class="form-input"></div>
            <div class="form-group"><label class="form-label">Adresse</label><textarea v-model="form.adresse" class="form-input"></textarea></div>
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
const form = ref({ nom: '', prenom: '', email: '', telephone: '', adresse: '' })

const openModal = (item = null) => { editingItem.value = item; form.value = item ? {...item} : { nom: '', prenom: '', email: '', telephone: '', adresse: '' }; showModal.value = true }
const closeModal = () => { showModal.value = false; editingItem.value = null }
const saveItem = async () => {
  if (editingItem.value) await garageStore.updateClient(editingItem.value.id, form.value)
  else await garageStore.createClient(form.value)
  await garageStore.fetchClients(); closeModal()
}
const deleteItem = async (id) => { if(confirm('Supprimer?')) { await garageStore.deleteClient(id); await garageStore.fetchClients() }}

onMounted(() => garageStore.fetchClients())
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
