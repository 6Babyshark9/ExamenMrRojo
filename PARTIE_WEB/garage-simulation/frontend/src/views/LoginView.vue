<template>
  <div class="login-page">
    <div class="login-container glass">
      <div class="login-header">
        <h1>Garage Simulation</h1>
        <p>{{ isRegistering ? 'Créez un compte administrateur' : 'Connectez-vous pour accéder au backoffice' }}</p>
      </div>

      <form @submit.prevent="handleLogin" class="login-form">
        <div v-if="error" class="alert alert-danger">
          {{ error }}
        </div>

        <div class="form-group">
          <label class="form-label">Email</label>
          <input 
            type="email" 
            v-model="email" 
            class="form-input"
            placeholder="admin@garage.com"
            required
          />
        </div>

        <div class="form-group">
          <label class="form-label">Mot de passe</label>
          <input 
            type="password" 
            v-model="password" 
            class="form-input"
            placeholder="••••••••"
            required
          />
        </div>

        <button 
          type="submit" 
          class="btn btn-primary btn-lg w-full"
          :disabled="loading"
        >
          <span v-if="loading" class="spinner" style="width: 20px; height: 20px;"></span>
          <span v-else>{{ isRegistering ? 'S\'inscrire' : 'Se connecter' }}</span>
        </button>
      </form>
      
      <div class="text-center mb-lg">
        <a href="#" @click.prevent="toggleMode" class="text-sm text-primary hover:underline">
            {{ isRegistering ? 'Déjà un compte ? Se connecter' : 'Pas encore de compte ? S\'inscrire' }}
        </a>
      </div>

      <div class="client-access-section mt-xl">
        <div class="divider">
          <span>OU</span>
        </div>
        <p class="text-center text-muted mb-md">Vous êtes un client ?</p>
        <router-link to="/suivi" class="btn btn-secondary w-full">
          Suivre ma réparation
        </router-link>
      </div>

      <div class="login-footer">
        <p>Identifiants de démonstration :</p>
        <code>admin@garage.com / password</code>
      </div>
    </div>

    <!-- Background decoration -->
    <div class="bg-decoration">
      <div class="bg-circle bg-circle-1"></div>
      <div class="bg-circle bg-circle-2"></div>
      <div class="bg-circle bg-circle-3"></div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const email = ref('')
const password = ref('')
const isRegistering = ref(false)

const loading = computed(() => authStore.loading)
const error = computed(() => authStore.error)

const toggleMode = () => {
    isRegistering.value = !isRegistering.value
    authStore.error = null // Clear errors when switching
}

const handleLogin = async () => {
  const credentials = {
    email: email.value,
    password: password.value
  }

  let success
  if (isRegistering.value) {
      success = await authStore.register(credentials)
  } else {
      success = await authStore.login(credentials)
  }

  if (success) {
    router.push('/')
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-lg);
  position: relative;
  overflow: hidden;
}

.login-container {
  width: 100%;
  max-width: 420px;
  padding: var(--space-2xl);
  border-radius: var(--border-radius-lg);
  position: relative;
  z-index: 1;
}

.login-header {
  text-align: center;
  margin-bottom: var(--space-xl);
}

.login-logo {
  font-size: 4rem;
  margin-bottom: var(--space-md);
  animation: float 3s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

.login-header h1 {
  font-size: 1.75rem;
  margin-bottom: var(--space-sm);
  background: linear-gradient(135deg, var(--primary-400), var(--primary-600));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.login-header p {
  color: var(--text-muted);
  margin-bottom: 0;
}

.login-form {
  margin-bottom: var(--space-xl);
}

.login-footer {
  text-align: center;
  padding-top: var(--space-lg);
  border-top: 1px solid var(--border-color);
}

.login-footer p {
  font-size: 0.875rem;
  color: var(--text-muted);
  margin-bottom: var(--space-sm);
}

.login-footer code {
  display: inline-block;
  padding: var(--space-xs) var(--space-sm);
  background: var(--bg-secondary);
  border-radius: var(--border-radius-sm);
  font-size: 0.75rem;
  color: var(--primary-400);
}

/* Background decoration */
.bg-decoration {
  position: fixed;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}

.bg-circle {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.4;
}

.bg-circle-1 {
  width: 400px;
  height: 400px;
  background: var(--primary-600);
  top: -100px;
  right: -100px;
}

.bg-circle-2 {
  width: 300px;
  height: 300px;
  background: var(--primary-400);
  bottom: -50px;
  left: -50px;
}

.bg-circle-3 {
  width: 200px;
  height: 200px;
  background: var(--success-500);
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}
</style>
