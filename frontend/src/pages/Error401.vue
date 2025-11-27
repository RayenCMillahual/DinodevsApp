<template>
  <div class="error-401-container">
    <div class="error-card">
      <div class="icon-container">
        <div class="icon-circle">
          <svg
            class="shield-icon"
            xmlns="http://www.w3.org/2000/svg"
            width="64"
            height="64"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
            <path d="M12 8v4" />
            <path d="M12 16h.01" />
          </svg>
        </div>
      </div>

      <!-- Título -->
      <h1 class="error-code">401</h1>
      <h2 class="error-title">No Autorizado</h2>

      <!-- Mensaje -->
      <p class="error-message">
        No tenés permisos para acceder a este recurso. Por favor, verificá tu
        autenticación o contactá al administrador.
      </p>

      <!-- Detalles adicionales -->
      <div class="error-details">
        <p class="details-title"><strong>Posibles causas:</strong></p>
        <ul class="details-list">
          <li>Tu sesión expiró</li>
          <li>No tenés los permisos necesarios</li>
          <li>Tu email no está verificado</li>
          <li>Hubo un error en la verificación de credenciales</li>
        </ul>
      </div>

      <!-- Botones de acción -->
      <div class="action-buttons">
        <button @click="handleGoHome" class="btn btn-primary">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
          Volver al Inicio
        </button>

        <button v-if="!isAuthenticated" @click="handleLogin" class="btn btn-secondary">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
            <polyline points="10 17 15 12 10 7" />
            <line x1="15" x2="3" y1="12" y2="12" />
          </svg>
          Iniciar Sesión
        </button>
      </div>

      <!-- Ayuda adicional -->
      <p class="help-text">
        ¿Necesitás ayuda?
        <a href="mailto:soporte@dinodevs.com" class="help-link">
          Contactá a soporte
        </a>
      </p>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useAuth0 } from '@auth0/auth0-vue'

const router = useRouter()
const { loginWithRedirect, isAuthenticated } = useAuth0()

const handleGoHome = () => {
  router.push('/')
}

const handleLogin = () => {
  loginWithRedirect({
    authorizationParams: {
      redirect_uri: `${window.location.origin}/callback`
    }
  })
}
</script>

<style scoped>
.error-401-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #fef2f2 0%, #fed7aa 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}

.error-card {
  max-width: 28rem;
  width: 100%;
  background: white;
  border-radius: 1rem;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1),
    0 10px 10px -5px rgba(0, 0, 0, 0.04);
  padding: 2rem;
  text-align: center;
}

.icon-container {
  display: flex;
  justify-content: center;
  margin-bottom: 1.5rem;
}

.icon-circle {
  background: #fee2e2;
  border-radius: 50%;
  padding: 1.5rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.shield-icon {
  color: #dc2626;
}

.error-code {
  font-size: 2.25rem;
  font-weight: 700;
  color: #111827;
  margin: 0 0 0.5rem 0;
}

.error-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 1rem 0;
}

.error-message {
  color: #4b5563;
  margin: 0 0 1.5rem 0;
  line-height: 1.5;
}

.error-details {
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 0.5rem;
  padding: 1rem;
  margin-bottom: 1.5rem;
}

.details-title {
  font-size: 0.875rem;
  color: #b91c1c;
  margin: 0 0 0.5rem 0;
}

.details-list {
  font-size: 0.875rem;
  color: #dc2626;
  margin: 0;
  padding-left: 1.5rem;
  text-align: left;
  list-style-type: disc;
}

.details-list li {
  margin-top: 0.25rem;
}

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
}

@media (min-width: 640px) {
  .action-buttons {
    flex-direction: row;
  }
}

.btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  font-weight: 500;
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  transition: all 0.2s;
  border: none;
  cursor: pointer;
  font-size: 1rem;
}

.btn-primary {
  background: #1f2937;
  color: white;
}

.btn-primary:hover {
  background: #111827;
}

.btn-secondary {
  background: #2563eb;
  color: white;
}

.btn-secondary:hover {
  background: #1d4ed8;
}

.help-text {
  font-size: 0.875rem;
  color: #6b7280;
  margin: 0;
}

.help-link {
  color: #2563eb;
  text-decoration: none;
}

.help-link:hover {
  text-decoration: underline;
}
</style>