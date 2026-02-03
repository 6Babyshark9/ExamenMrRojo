import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes = [
    {
        path: '/suivi',
        name: 'Suivi',
        component: () => import('@/views/SuiviView.vue'),
        meta: { guest: true }
    },
    {
        path: '/login',
        name: 'Login',
        component: () => import('@/views/LoginView.vue'),
        meta: { guest: true }
    },
    {
        path: '/',
        component: () => import('@/layouts/MainLayout.vue'),
        meta: { requiresAuth: true },
        children: [
            {
                path: '',
                name: 'Dashboard',
                component: () => import('@/views/DashboardView.vue')
            },
            {
                path: 'interventions',
                name: 'Interventions',
                component: () => import('@/views/InterventionsView.vue')
            },
            {
                path: 'clients',
                name: 'Clients',
                component: () => import('@/views/ClientsView.vue')
            },
            {
                path: 'voitures',
                name: 'Voitures',
                component: () => import('@/views/VoituresView.vue')
            },
            {
                path: 'reparations',
                name: 'Reparations',
                component: () => import('@/views/ReparationsView.vue')
            },
            {
                path: 'statistiques',
                name: 'Statistiques',
                component: () => import('@/views/StatistiquesView.vue')
            }
        ]
    },
    {
        path: '/:pathMatch(.*)*',
        redirect: '/'
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

// Navigation guard
router.beforeEach(async (to, from, next) => {
    const authStore = useAuthStore()

    // Attendre que Firebase soit initialisé (Désactivé pour le bypass)
    /*
    if (!authStore.isInitialized) {
        await authStore.init()
    }
    */

    if (to.meta.requiresAuth && !authStore.isAuthenticated) {
        next({ name: 'Login' })
    } else if (to.meta.guest && authStore.isAuthenticated) {
        next({ name: 'Dashboard' })
    } else {
        next()
    }
})

export default router
