<template>
  <div class="suivi-container">
    <div class="background-blobs">
      <div class="blob blob-1"></div>
      <div class="blob blob-2"></div>
      <div class="blob blob-3"></div>
    </div>

    <div class="suivi-content">
      <header class="hero">
        <h1 class="premium-title">Suivi de Réparation</h1>
        <p class="subtitle">Consultez l'avancement de votre véhicule en temps réel</p>
      </header>

      <div class="search-section glass-morphism">
        <div class="search-box">
          <input 
            v-model="immatriculation" 
            placeholder="N° d'immatriculation (ex: 1234 TAB)" 
            class="premium-input"
            @keyup.enter="rechercher"
          >
          <button @click="rechercher" class="btn-premium" :disabled="loading">
            <span v-if="!loading">Rechercher</span>
            <span v-else class="loader"></span>
          </button>
        </div>
        <p v-if="error" class="error-msg">{{ error }}</p>
      </div>

      <TransitionGroup name="list" tag="div" class="results-grid">
        <div v-for="rep in reparations" :key="rep.id" class="rep-card glass-morphism">
          <div class="rep-header">
            <div class="voiture-info">
              <h3>{{ rep.voiture.marque }} {{ rep.voiture.modele }}</h3>
              <span class="plate">{{ rep.voiture.immatriculation }}</span>
            </div>
            <div class="status-badge" :class="rep.status">
              {{ formatStatut(rep.status) }}
            </div>
          </div>

          <div class="rep-body">
            <div class="panne-info">
              <label>Description du problème</label>
              <p>{{ rep.description_panne }}</p>
            </div>

            <div v-if="rep.interventions?.length > 0" class="interventions-list">
              <label>Interventions</label>
              <ul>
                <li v-for="int in rep.interventions" :key="int.id">
                  {{ int.nom }}
                </li>
              </ul>
            </div>
          </div>

          <div class="rep-footer">
            <div class="date-info">
              <span v-if="rep.date_debut">Début: {{ formatDate(rep.date_debut) }}</span>
              <span v-if="rep.date_fin">Fin: {{ formatDate(rep.date_fin) }}</span>
            </div>
            <div class="price-info" v-if="rep.status === 'terminee'">
                <span class="total-label">Total:</span>
                <span class="total-amount">{{ formatPrice(rep.montant_total) }}</span>
            </div>
          </div>
        </div>
      </TransitionGroup>

      <div v-if="!loading && reparations.length === 0 && searched" class="empty-state glass-morphism">
        <p>Aucun dossier trouvé pour cette immatriculation.</p>
      </div>

      <div class="actions">
        <router-link to="/login" class="back-link">Retour à l'accueil</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import api from '@/services/api'

const immatriculation = ref('')
const reparations = ref([])
const loading = ref(false)
const error = ref(null)
const searched = ref(false)

const rechercher = async () => {
    if (!immatriculation.value) return
    
    loading.value = true
    error.value = null
    searched.value = true
    
    try {
        const response = await api.getSuivi(immatriculation.value)
        reparations.value = response.data.data
    } catch (err) {
        reparations.value = []
        error.value = err.response?.data?.message || 'Erreur lors de la recherche'
    } finally {
        loading.value = false
    }
}

const formatStatut = (statut) => {
    const map = {
        'en_attente': 'En attente',
        'en_cours': 'En cours',
        'terminee': 'Terminée'
    }
    return map[statut] || statut
}

const formatDate = (date) => {
    return new Date(date).toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric'
    })
}

const formatPrice = (price) => {
    return new Intl.NumberFormat('fr-MG', { style: 'currency', currency: 'MGA' })
        .format(price)
        .replace('MGA', 'Ar')
}
</script>

<style scoped>
.suivi-container {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 4rem 2rem;
  background-color: #0f172a;
  color: #f8fafc;
  overflow-x: hidden;
  position: relative;
}

.background-blobs {
  position: fixed;
  inset: 0;
  z-index: 0;
  overflow: hidden;
}

.blob {
  position: absolute;
  filter: blur(80px);
  opacity: 0.4;
  border-radius: 50%;
  animation: float 20s infinite alternate;
}

.blob-1 {
  width: 500px;
  height: 500px;
  background: #3b82f6;
  top: -10%;
  left: -10%;
}

.blob-2 {
  width: 400px;
  height: 400px;
  background: #8b5cf6;
  bottom: -10%;
  right: -5%;
  animation-delay: -5s;
}

.blob-3 {
  width: 300px;
  height: 300px;
  background: #ec4899;
  top: 40%;
  right: 15%;
  animation-delay: -10s;
}

@keyframes float {
  from { transform: translate(0, 0) rotate(0deg); }
  to { transform: translate(100px, 50px) rotate(30deg); }
}

.suivi-content {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 800px;
}

.hero {
  text-align: center;
  margin-bottom: 3rem;
}

.premium-title {
  font-size: 3.5rem;
  font-weight: 800;
  margin-bottom: 1rem;
  background: linear-gradient(to right, #60a5fa, #a78bfa, #f472b6);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  letter-spacing: -2px;
}

.subtitle {
  font-size: 1.25rem;
  color: #94a3b8;
}

.glass-morphism {
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 1.5rem;
}

.search-section {
  padding: 2.5rem;
  margin-bottom: 3rem;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
}

.search-box {
  display: flex;
  gap: 1rem;
}

.premium-input {
  flex: 1;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  padding: 1.25rem 1.5rem;
  border-radius: 1rem;
  color: white;
  font-size: 1.1rem;
  transition: all 0.3s ease;
}

.premium-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.2);
  background: rgba(255, 255, 255, 0.08);
}

.btn-premium {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  color: white;
  border: none;
  padding: 0 2rem;
  border-radius: 1rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-premium:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(59, 130, 246, 0.4);
}

.btn-premium:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.error-msg {
  color: #f87171;
  margin-top: 1rem;
  font-size: 0.9rem;
  text-align: center;
}

.results-grid {
  display: grid;
  gap: 2rem;
}

.rep-card {
  padding: 2rem;
  transition: transform 0.3s ease;
}

.rep-card:hover {
  transform: scale(1.02);
}

.rep-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1.5rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  padding-bottom: 1rem;
}

.voiture-info h3 {
  font-size: 1.5rem;
  margin-bottom: 0.25rem;
}

.plate {
  font-family: 'Monaco', monospace;
  background: #1e293b;
  padding: 0.25rem 0.5rem;
  border-radius: 0.4rem;
  font-size: 0.9rem;
  color: #60a5fa;
}

.status-badge {
  padding: 0.5rem 1rem;
  border-radius: 2rem;
  font-size: 0.85rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.status-badge.en_attente { background: rgba(234, 179, 8, 0.1); color: #eab308; border: 1px solid rgba(234, 179, 8, 0.3); }
.status-badge.en_cours { background: rgba(59, 130, 246, 0.1); color: #3b82f6; border: 1px solid rgba(59, 130, 246, 0.3); }
.status-badge.terminee { background: rgba(34, 197, 94, 0.1); color: #22c55e; border: 1px solid rgba(34, 197, 94, 0.3); }

.rep-body {
  margin-bottom: 1.5rem;
}

.rep-body label {
  display: block;
  font-size: 0.8rem;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 0.5rem;
}

.panne-info p {
  font-size: 1.1rem;
  line-height: 1.6;
}

.interventions-list {
  margin-top: 1.5rem;
}

.interventions-list ul {
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.interventions-list li {
  background: rgba(255, 255, 255, 0.05);
  padding: 0.3rem 0.8rem;
  border-radius: 0.5rem;
  font-size: 0.9rem;
}

.rep-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 1.5rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.date-info {
  font-size: 0.85rem;
  color: #64748b;
  display: flex;
  flex-direction: column;
}

.price-info {
    text-align: right;
}

.total-label {
    display: block;
    font-size: 0.8rem;
    color: #64748b;
}

.total-amount {
    font-size: 1.5rem;
    font-weight: 800;
    color: #22c55e;
}

.empty-state {
  padding: 3rem;
  text-align: center;
  color: #94a3b8;
}

.actions {
  margin-top: 3rem;
  text-align: center;
}

.back-link {
  color: #64748b;
  text-decoration: none;
  transition: color 0.3s ease;
}

.back-link:hover {
  color: white;
}

.loader {
  width: 20px;
  height: 20px;
  border: 3px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: white;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.list-enter-active, .list-leave-active { transition: all 0.5s ease; }
.list-enter-from, .list-leave-to { opacity: 0; transform: translateY(30px); }
</style>
