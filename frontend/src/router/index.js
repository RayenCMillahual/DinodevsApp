import { createRouter, createWebHistory } from 'vue-router';
import DinoHome from '@/views/DinoHome.vue';
import DinoJuegos from '@/views/DinoJuegos.vue';
import DinoInformacion from '@/views/DinoInformacion.vue';
import MemoryGame from '@/components/MemoryGame.vue';
import RegisterPrompt from '@/views/RegisterPrompt.vue';
import UserProfile from '@/views/UserProfile.vue';

// Helper para obtener instancia de Auth0 desde localStorage (set por App.vue)
function getAuth0Instance() {
  return window.__auth0Instance;
}

async function checkEmailVerification(user, getAccessTokenSilently) {
  try {
    if (user.value?.email_verified) return true

    const token = await getAccessTokenSilently({
      authorizationParams: { audience: import.meta.env.VITE_AUTH0_AUDIENCE },
      cacheMode: 'off',
      ignoreCache: true
    })

    const API = import.meta.env.VITE_API_BASE
    const response = await fetch(`${API}/auth/check-verification`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })

    if (response.ok) {
      const data = await response.json()
      return !!data.email_verified
    }
    return false
  } catch (e) {
    console.error('Error verificando email:', e)
    return false
  }
}

async function requiresEmailVerification(to, from, next) {
  const auth0 = getAuth0Instance();

  if (!auth0) {
    // Auth0 aún no está listo, redirigir a home
    next('/');
    return;
  }

  try {
    // Si no está autenticado, redirigir al login
    if (!auth0.isAuthenticated.value) {
      await auth0.loginWithRedirect({
        appState: { target: to.fullPath },
        authorizationParams: {
          redirect_uri: `${window.location.origin}/callback`
        }
      });
      return;
    }

    // Verificar si el email está verificado
    const emailVerified = await checkEmailVerification(auth0.user, auth0.getAccessTokenSilently);

    if (!emailVerified) {
      // Si el email no está verificado, redirigir a RegisterPrompt
      next('/register-prompt');
      return;
    }

    // Si todo está bien, permitir acceso
    next();
  } catch (error) {
    console.error('Error en guard de verificación:', error);
    // En caso de error, redirigir a RegisterPrompt por seguridad
    next('/register-prompt');
  }
}

// Guard solo para autenticación (sin verificar email)
async function requiresAuth(to, from, next) {
  const auth0 = getAuth0Instance();

  if (!auth0) {
    // Auth0 aún no está listo, redirigir a home
    next('/');
    return;
  }

  if (!auth0.isAuthenticated.value) {
    await auth0.loginWithRedirect({
      appState: { target: to.fullPath },
      authorizationParams: {
        redirect_uri: `${window.location.origin}/callback`
      }
    });
    return;
  }

  next();
}

const routes = [
  { 
    path: '/', 
    component: DinoHome,
    name: 'home',
    meta: {
      title: 'Inicio - DinosDevs'
    }
  },
  
  // Callback de Auth0
  {
    path: '/callback',
    component: () => import('@/views/CallbackPage.vue'),
    name: 'callback',
    meta: {
      title: 'Autenticando... - DinosDevs'
    }
  },

  // Juegos (requiere autenticación y email verificado)
  {
    path: '/juegos',
    component: DinoJuegos,
    name: 'juegos',
    beforeEnter: requiresEmailVerification,
    meta: {
      requiresAuth: true,
      requiresEmailVerification: true,
      title: 'Juegos - DinosDevs'
    }
  },
  
  // Información
  { 
    path: '/informacion', 
    component: DinoInformacion,
    name: 'informacion',
    meta: {
      title: 'Información - DinosDevs'
    }
  },
  
  // Memory Game (requiere autenticación y email verificado)
  {
    path: '/memory-game',
    component: MemoryGame,
    name: 'memory-game',
    beforeEnter: requiresEmailVerification,
    meta: {
      requiresAuth: true,
      requiresEmailVerification: true,
      title: 'Juego de Memoria - DinosDevs'
    }
  },
  
  // Register Prompt (solo requiere autenticación)
  {
    path: '/register-prompt',
    component: RegisterPrompt,
    name: 'register-prompt',
    beforeEnter: requiresAuth,
    meta: {
      requiresAuth: true,
      title: 'Verificar Email - DinosDevs'
    }
  },

  // User Profile (requiere autenticación)
  {
    path: '/perfil',
    component: UserProfile,
    name: 'profile',
    beforeEnter: requiresAuth,
    meta: {
      requiresAuth: true,
      title: 'Mi Perfil - DinosDevs'
    }
  },

  // Ruta catch-all para 404 (redirige al home)
  {
    path: '/:pathMatch(.*)*',
    redirect: '/',
    name: 'not-found'
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// Guard global para manejar títulos de página
router.afterEach((to) => {
  document.title = to.meta.title || 'DinosDevs - Explora el Mundo Jurásico';
});

// Guard global para manejo de rutas
router.beforeEach((to, from, next) => {
  // Debug logging solo en desarrollo
  if (import.meta.env.DEV) {
    console.log(`Navegando de ${from.path} a ${to.path}`);
  }
  next();
});

export default router;