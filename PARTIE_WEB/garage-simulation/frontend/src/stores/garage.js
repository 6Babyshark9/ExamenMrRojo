import { defineStore } from 'pinia'
import api from '@/services/api'

export const useGarageStore = defineStore('garage', {
    state: () => ({
        // Garage status
        garageStatus: {
            places_restantes: 2,
            max_places: 2,
            peut_demarrer: true,
            reparations_en_cours: []
        },

        // Statistiques
        statistiques: null,

        // Data
        clients: [],
        voitures: [],
        interventions: [],
        reparations: [],

        // Loading states
        loading: false,

        // Notifications
        notification: null
    }),

    getters: {
        placesOccupees: (state) => state.garageStatus.max_places - state.garageStatus.places_restantes,

        reparationsEnAttente: (state) =>
            state.reparations.filter(r => r.status === 'en_attente'),

        reparationsEnCours: (state) =>
            state.reparations.filter(r => r.status === 'en_cours'),

        reparationsTerminees: (state) =>
            state.reparations.filter(r => r.status === 'terminee'),

        // Enriched Data (Joins)
        voituresCompletes: (state) => {
            return state.voitures.map(voiture => {
                const client = state.clients.find(c => c.id === voiture.client_id)
                return { ...voiture, client }
            })
        },

        reparationsCompletes: (state) => {
            // Use the enriched cars first
            const enrichedCars = state.voitures.map(voiture => {
                const client = state.clients.find(c => c.id === voiture.client_id)
                return { ...voiture, client }
            })

            return state.reparations.map(reparation => {
                const voiture = enrichedCars.find(v => v.id === reparation.voiture_id)
                // Also map interventions if needed, though they might be separate
                return { ...reparation, voiture }
            })
        }
    },

    actions: {
        // Notifications
        showNotification(message, type = 'success') {
            this.notification = { message, type }
            setTimeout(() => {
                this.notification = null
            }, 3000)
        },

        // Garage Status
        async fetchGarageStatus() {
            try {
                const response = await api.getGarageStatus()
                this.garageStatus = response.data.data
            } catch (error) {
                console.error('Erreur chargement statut garage:', error)
            }
        },

        // Statistiques
        async fetchStatistiques() {
            try {
                const response = await api.getStatistiques()
                this.statistiques = response.data.data
            } catch (error) {
                console.error('Erreur chargement statistiques:', error)
            }
        },

        // Clients
        async fetchClients(params = {}) {
            this.loading = true
            try {
                const response = await api.getClients(params)
                this.clients = response.data.data.data || response.data.data
                return response.data.data
            } catch (error) {
                console.error('Erreur chargement clients:', error)
            } finally {
                this.loading = false
            }
        },

        async createClient(data) {
            try {
                const response = await api.createClient(data)
                this.showNotification('Client créé avec succès')
                return response.data.data
            } catch (error) {
                this.showNotification(error.response?.data?.message || 'Erreur', 'danger')
                throw error
            }
        },

        async updateClient(id, data) {
            try {
                const response = await api.updateClient(id, data)
                this.showNotification('Client mis à jour')
                return response.data.data
            } catch (error) {
                this.showNotification(error.response?.data?.message || 'Erreur', 'danger')
                throw error
            }
        },

        async deleteClient(id) {
            try {
                await api.deleteClient(id)
                this.showNotification('Client supprimé')
            } catch (error) {
                this.showNotification(error.response?.data?.message || 'Erreur', 'danger')
                throw error
            }
        },

        // Voitures
        async fetchVoitures(params = {}) {
            this.loading = true
            try {
                const response = await api.getVoitures(params)
                this.voitures = response.data.data.data || response.data.data
                return response.data.data
            } catch (error) {
                console.error('Erreur chargement voitures:', error)
            } finally {
                this.loading = false
            }
        },

        async createVoiture(data) {
            try {
                const response = await api.createVoiture(data)
                this.showNotification('Voiture créée avec succès')
                return response.data.data
            } catch (error) {
                this.showNotification(error.response?.data?.message || 'Erreur', 'danger')
                throw error
            }
        },

        async updateVoiture(id, data) {
            try {
                const response = await api.updateVoiture(id, data)
                this.showNotification('Voiture mise à jour')
                return response.data.data
            } catch (error) {
                this.showNotification(error.response?.data?.message || 'Erreur', 'danger')
                throw error
            }
        },

        async deleteVoiture(id) {
            try {
                await api.deleteVoiture(id)
                this.showNotification('Voiture supprimée')
            } catch (error) {
                this.showNotification(error.response?.data?.message || 'Erreur', 'danger')
                throw error
            }
        },

        // Interventions
        async fetchInterventions(params = {}) {
            this.loading = true
            try {
                const response = await api.getInterventions(params)
                this.interventions = response.data.data.data || response.data.data
                return response.data.data
            } catch (error) {
                console.error('Erreur chargement interventions:', error)
            } finally {
                this.loading = false
            }
        },

        async createIntervention(data) {
            try {
                const response = await api.createIntervention(data)
                this.showNotification('Intervention créée avec succès')
                return response.data.data
            } catch (error) {
                this.showNotification(error.response?.data?.message || 'Erreur', 'danger')
                throw error
            }
        },

        async updateIntervention(id, data) {
            try {
                const response = await api.updateIntervention(id, data)
                this.showNotification('Intervention mise à jour')
                return response.data.data
            } catch (error) {
                this.showNotification(error.response?.data?.message || 'Erreur', 'danger')
                throw error
            }
        },

        async deleteIntervention(id) {
            try {
                await api.deleteIntervention(id)
                this.showNotification('Intervention supprimée')
            } catch (error) {
                this.showNotification(error.response?.data?.message || 'Erreur', 'danger')
                throw error
            }
        },

        // Réparations
        async fetchReparations(params = {}) {
            this.loading = true
            try {
                const response = await api.getReparations(params)
                this.reparations = response.data.data.data || response.data.data
                return response.data.data
            } catch (error) {
                console.error('Erreur chargement réparations:', error)
            } finally {
                this.loading = false
            }
        },

        async createReparation(data) {
            try {
                const response = await api.createReparation(data)
                this.showNotification('Réparation créée avec succès')
                await this.fetchGarageStatus()
                return response.data.data
            } catch (error) {
                this.showNotification(error.response?.data?.message || 'Erreur', 'danger')
                throw error
            }
        },

        async demarrerReparation(id) {
            try {
                const response = await api.demarrerReparation(id)
                this.showNotification('Réparation démarrée')
                await this.fetchGarageStatus()
                return response.data.data
            } catch (error) {
                this.showNotification(error.response?.data?.message || 'Erreur', 'danger')
                throw error
            }
        },

        async terminerReparation(id) {
            try {
                const response = await api.terminerReparation(id)
                this.showNotification('Réparation terminée')
                await this.fetchGarageStatus()
                return response.data.data
            } catch (error) {
                this.showNotification(error.response?.data?.message || 'Erreur', 'danger')
                throw error
            }
        },

        async deleteReparation(id) {
            try {
                await api.deleteReparation(id)
                this.showNotification('Réparation supprimée')
                await this.fetchGarageStatus()
            } catch (error) {
                this.showNotification(error.response?.data?.message || 'Erreur', 'danger')
                throw error
            }
        }
    }
})
