import { defineStore } from 'pinia'
import api from '@/services/api'
import { auth, onAuthStateChanged } from '@/firebase/config'

export const useAuthStore = defineStore('auth', {
    state: () => ({
        user: null,
        token: null,
        loading: false,
        error: null,
        isInitialized: false
    }),

    getters: {
        isAuthenticated: (state) => !!state.user,
        isAdmin: (state) => state.user?.email === 'admin@garage.com'
    },

    actions: {
        async login(credentials) {
            this.loading = true
            this.error = null

            try {
                const response = await api.login(credentials)
                const { user, token } = response.data.data

                this.user = user
                this.token = token

                localStorage.setItem('user', JSON.stringify(user))
                localStorage.setItem('token', token)

                return true
            } catch (error) {
                console.error('Login error:', error)
                this.error = 'Email ou mot de passe incorrect'
                return false
            } finally {
                this.loading = false
            }
        },

        async register(credentials) {
            this.loading = true
            this.error = null

            try {
                const response = await api.register(credentials)
                const { user, token } = response.data.data

                this.user = user
                this.token = token

                localStorage.setItem('user', JSON.stringify(user))
                localStorage.setItem('token', token)

                return true
            } catch (error) {
                console.error('Register error:', error)
                this.error = error.code === 'auth/email-already-in-use'
                    ? 'Cet email est déjà utilisé'
                    : 'Erreur lors de l\'inscription'
                return false
            } finally {
                this.loading = false
            }
        },

        async logout() {
            try {
                await api.logout()
            } catch (error) {
                console.error('Logout error:', error)
            } finally {
                this.user = null
                this.token = null
                localStorage.removeItem('user')
                localStorage.removeItem('token')
            }
        },

        // Initialiser l'écouteur de changement d'état Firebase
        init() {
            return new Promise((resolve) => {
                onAuthStateChanged(auth, (user) => {
                    if (user) {
                        this.user = user
                        this.token = user.accessToken
                        localStorage.setItem('user', JSON.stringify(user))
                        localStorage.setItem('token', user.accessToken)
                    } else {
                        this.user = null
                        this.token = null
                        localStorage.removeItem('user')
                        localStorage.removeItem('token')
                    }
                    this.isInitialized = true
                    resolve(user)
                })
            })
        }
    }
})
