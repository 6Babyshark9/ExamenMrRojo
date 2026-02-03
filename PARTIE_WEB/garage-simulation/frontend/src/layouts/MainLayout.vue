<template>
  <div class="main-layout">
    <!-- Sidebar -->
    <aside class="sidebar glass">
      <div class="sidebar-header">
        <div class="logo">
          <span class="logo-text">Garage Pro</span>
        </div>
      </div>

      <div class="garage-info-card glass-morphism">
        <div class="info-label">Places disponibles</div>
        <div class="info-value">
          {{ garageStore.garageStatus.places_restantes }} / {{ garageStore.garageStatus.max_places }}
          <div class="capacity-bar">
            <div 
              class="capacity-fill" 
              :style="{ width: (garageStore.placesOccupees / garageStore.garageStatus.max_places * 100) + '%' }"
              :class="{ 'full': !garageStore.garageStatus.peut_demarrer }"
            ></div>
          </div>
        </div>
      </div>

      <!-- Navigation -->
      <nav class="sidebar-nav">
        <router-link to="/" class="nav-item" exact-active-class="active">
          <span class="nav-text">Tableau de bord</span>
        </router-link>
        <router-link to="/reparations" class="nav-item" active-class="active">
          <span class="nav-text">Réparations</span>
        </router-link>
        <router-link to="/interventions" class="nav-item" active-class="active">
          <span class="nav-text">Interventions</span>
        </router-link>
        <router-link to="/clients" class="nav-item" active-class="active">
          <span class="nav-text">Clients</span>
        </router-link>
        <router-link to="/voitures" class="nav-item" active-class="active">
          <span class="nav-text">Voitures</span>
        </router-link>
        <router-link to="/statistiques" class="nav-item" active-class="active">
          <span class="nav-text">Statistiques</span>
        </router-link>
      </nav>

      <div class="sidebar-footer">
        <div class="user-block">
          <div class="user-avatar">{{ authStore.user?.name?.charAt(0) }}</div>
          <div class="user-info">
            <div class="user-name">{{ authStore.user?.name }}</div>
            <div class="user-role">{{ authStore.user?.role }}</div>
          </div>
        </div>
        <button class="btn-logout" @click="handleLogout">
          Déconnexion
        </button>
      </div>
    </aside>

    <!-- Main Content -->
    <main class="content-area">
      <div class="container">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </div>
    </main>

    <!-- Notifications -->
    <div class="notifications-container">
      <TransitionGroup name="list">
        <div 
          v-for="note in garageStore.notifications" 
          :key="note.id" 
          class="notification" 
          :class="note.type"
        >
          {{ note.message }}
        </div>
      </TransitionGroup>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useGarageStore } from '@/stores/garage'

const router = useRouter()
const authStore = useAuthStore()
const garageStore = useGarageStore()

const handleLogout = async () => {
  await authStore.logout()
  router.push('/login')
}

onMounted(() => {
  garageStore.fetchGarageStatus()
})
</script>

<style scoped>
.main-layout {
  display: flex;
  min-height: 100vh;
  background-color: var(--bg-main);
}

.sidebar {
  width: 280px;
  height: 100vh;
  position: fixed;
  left: 0;
  top: 0;
  padding: var(--space-lg);
  display: flex;
  flex-direction: column;
  z-index: 100;
  border-right: 1px solid var(--border-color);
}

.logo-text {
  font-size: 1.5rem;
  font-weight: 800;
  background: var(--gradient-primary);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  letter-spacing: -1px;
}

.sidebar-header {
  padding-bottom: var(--space-xl);
}

.garage-info-card {
  padding: var(--space-md);
  border-radius: var(--border-radius);
  margin-bottom: var(--space-xl);
  background: rgba(255, 255, 255, 0.03);
}

.info-label {
  font-size: 0.75rem;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: var(--space-xs);
}

.info-value {
  font-size: 1.1rem;
  font-weight: 700;
}

.capacity-bar {
  height: 4px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 2px;
  margin-top: var(--space-sm);
  overflow: hidden;
}

.capacity-fill {
  height: 100%;
  background: var(--primary-500);
  transition: width 0.5s ease;
}

.capacity-fill.full {
  background: var(--danger-500);
}

.sidebar-nav {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
}

.nav-item {
  display: flex;
  align-items: center;
  padding: var(--space-md);
  border-radius: var(--border-radius-sm);
  color: var(--text-secondary);
  text-decoration: none;
  transition: all var(--transition);
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.05);
  color: var(--text-primary);
}

.nav-item.active {
  background: var(--gradient-primary);
  color: white;
  box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3);
}

.sidebar-footer {
  padding-top: var(--space-xl);
  border-top: 1px solid var(--border-color);
}

.user-block {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  margin-bottom: var(--space-lg);
}

.user-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--gradient-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  color: white;
}

.user-name {
  font-weight: 600;
  font-size: 0.95rem;
}

.user-role {
  font-size: 0.75rem;
  color: var(--text-muted);
  text-transform: capitalize;
}

.btn-logout {
  width: 100%;
  padding: var(--space-md);
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.2);
  color: #ef4444;
  border-radius: var(--border-radius-sm);
  cursor: pointer;
  font-weight: 600;
  transition: all var(--transition);
}

.btn-logout:hover {
  background: #ef4444;
  color: white;
}

.content-area {
  flex: 1;
  margin-left: 280px;
  padding: var(--space-xl);
}

.notifications-container {
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.notification {
  padding: 1rem 1.5rem;
  border-radius: 0.5rem;
  color: white;
  min-width: 250px;
  box-shadow: 0 10px 25px rgba(0,0,0,0.3);
  backdrop-filter: blur(10px);
}

.notification.success { background: rgba(34, 197, 94, 0.9); border: 1px solid #22c55e; }
.notification.error { background: rgba(239, 68, 68, 0.9); border: 1px solid #ef4444; }

.fade-enter-active, .fade-leave-active { transition: opacity 0.3s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
