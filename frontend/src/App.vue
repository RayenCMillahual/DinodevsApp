<template>
  <div class="wrapper transition-ease-linear">
    <header class="navbar">
      <!-- Logo Section -->
      <div class="navbar-brand">
        <RouterLink to="/" class="logo-container" @click="closeMenu">
          <img alt="Dinos Devs Logo" class="logo" src="@/assets/logoDinosDevs.png" width="160" height="160" />
          <span class="logo-text">DinosDevs</span>
        </RouterLink>
      </div>

      <!-- Desktop Navigation -->
      <nav class="navbar-menu">
        <div class="nav-items">
          <RouterLink to="/" class="nav-link" active-class="active">
            <i class="fas fa-home"></i>
            <span>Inicio</span>
          </RouterLink>
          <RouterLink to="/informacion" class="nav-link" active-class="active">
            <i class="fas fa-book"></i>
            <span>Información</span>
          </RouterLink>
          <RouterLink to="/juegos" class="nav-link" active-class="active">
            <i class="fas fa-gamepad"></i>
            <span>Juegos</span>
          </RouterLink>
        </div>

        <!-- Auth Section Desktop -->
        <div class="nav-auth-section">
          <button @click="toggleDarkMode" class="btn-theme-toggle" :title="isDarkMode ? 'Modo claro' : 'Modo oscuro'">
            <i :class="isDarkMode ? 'fas fa-sun' : 'fas fa-moon'"></i>
          </button>
          <button v-if="!isAuthenticated" @click="handleLogin" class="btn-login" title="Inicia sesión">
            <i class="fas fa-sign-in-alt"></i>
            <span>Login</span>
          </button>
          <div v-else class="user-info">
            <div class="user-avatar">{{ userInitial }}</div>
            <span class="user-name">{{ userName }}</span>
            <button @click="handleLogout" class="btn-logout" title="Cerrar sesión">
              <i class="fas fa-sign-out-alt"></i>
            </button>
          </div>
        </div>
      </nav>

      <!-- Mobile Menu Toggle -->
      <button class="menu-toggle" @click="toggleMenu" :class="{ active: isMenuOpen }" aria-label="Toggle menu">
        <span class="hamburger"></span>
        <span class="hamburger"></span>
        <span class="hamburger"></span>
      </button>

      <!-- Mobile Navigation -->
      <nav class="mobile-menu" :class="{ open: isMenuOpen }">
        <div class="mobile-menu-content">
          <RouterLink to="/" class="mobile-nav-link" @click="closeMenu">
            <i class="fas fa-home"></i>
            <span>Inicio</span>
          </RouterLink>
          <RouterLink to="/informacion" class="mobile-nav-link" @click="closeMenu">
            <i class="fas fa-book"></i>
            <span>Información</span>
          </RouterLink>
          <RouterLink to="/juegos" class="mobile-nav-link" @click="closeMenu">
            <i class="fas fa-gamepad"></i>
            <span>Juegos</span>
          </RouterLink>

          <!-- Mobile Auth Section -->
          <div class="mobile-auth-divider"></div>
          <button v-if="!isAuthenticated" @click="handleLoginMobile" class="mobile-auth-btn login">
            <i class="fas fa-sign-in-alt"></i>
            <span>Iniciar Sesión</span>
          </button>
          <div v-else class="mobile-user-info">
            <div class="mobile-user-header">
              <div class="mobile-user-avatar">{{ userInitial }}</div>
              <div class="mobile-user-details">
                <div class="mobile-user-name">{{ userName }}</div>
                <div class="mobile-user-email">{{ userEmail }}</div>
              </div>
            </div>
            <button @click="handleLogoutMobile" class="mobile-auth-btn logout">
              <i class="fas fa-sign-out-alt"></i>
              <span>Cerrar Sesión</span>
            </button>
          </div>
        </div>
      </nav>
    </header>

    <!-- Mobile Menu Overlay -->
    <div v-if="isMenuOpen" class="mobile-menu-overlay" @click="closeMenu"></div>

    <RouterView />
  </div>
</template>

<script setup>
import { RouterLink, RouterView } from 'vue-router'
import { ref, onMounted, computed } from 'vue'
import { useAuth0 } from '@auth0/auth0-vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const isMenuOpen = ref(false)
const isDarkMode = ref(false)
const { isAuthenticated, loginWithRedirect, logout, user, getAccessTokenSilently } = useAuth0()

// Computed properties
const userName = computed(() => {
  return user.value?.name?.split('@')[0] || user.value?.email?.split('@')[0] || 'Usuario'
})

const userEmail = computed(() => user.value?.email || '')

const userInitial = computed(() => {
  const name = userName.value
  return name ? name.charAt(0).toUpperCase() : 'U'
})

function toggleMenu() {
  isMenuOpen.value = !isMenuOpen.value
}

function closeMenu() {
  isMenuOpen.value = false
}

function handleLogin() {
  closeMenu()
  loginWithRedirect({
    authorizationParams: {
      redirect_uri: `${window.location.origin}/callback`,
      audience: import.meta.env.VITE_AUTH0_AUDIENCE,
      scope: 'openid profile email'
    }
  })
}

function handleLoginMobile() {
  closeMenu()
  handleLogin()
}

async function handleLogout() {
  closeMenu()
  try {
    await logout({
      logoutParams: {
        returnTo: window.location.origin
      }
    })
  } catch (error) {
    console.error('Error during logout:', error)
    window.location.href = window.location.origin
  }
}

function handleLogoutMobile() {
  handleLogout()
}

function toggleDarkMode() {
  isDarkMode.value = !isDarkMode.value
  document.documentElement.setAttribute('data-theme', isDarkMode.value ? 'dark' : 'light')
  localStorage.setItem('theme', isDarkMode.value ? 'dark' : 'light')
}

// Cerrar menú al hacer click fuera en móviles
onMounted(() => {
  const savedTheme = localStorage.getItem('theme') || 'light'
  isDarkMode.value = savedTheme === 'dark'
  document.documentElement.setAttribute('data-theme', savedTheme)

  window.__auth0Instance = {
    isAuthenticated,
    loginWithRedirect,
    user,
    getAccessTokenSilently
  }

  // Cerrar menú al cambiar ruta
  router.beforeEach(() => {
    closeMenu()
  })
})
</script>

<style scoped>
/* ============================================
   THEME VARIABLES
   ============================================ */
:root {
  --bg-primary: #ffffff;
  --bg-secondary: #f8f9fa;
  --bg-tertiary: #e9ecef;
  --text-primary: #1a3a1a;
  --text-secondary: #495057;
  --border-color: rgba(26, 58, 26, 0.1);
  --navbar-bg: linear-gradient(135deg, #1a3a1a 0%, #245a24 100%);
  --accent-primary: #4ade80;
  --accent-secondary: #22c55e;
  --glass-bg: rgba(255, 255, 255, 0.1);
  --glass-border: rgba(255, 255, 255, 0.2);
}

:root[data-theme='dark'] {
  --bg-primary: #0f1419;
  --bg-secondary: #1a1f26;
  --bg-tertiary: #252d38;
  --text-primary: #e9ecef;
  --text-secondary: #adb5bd;
  --border-color: rgba(255, 255, 255, 0.1);
  --navbar-bg: linear-gradient(135deg, #0f1419 0%, #1a2428 100%);
  --accent-primary: #6ee7b7;
  --accent-secondary: #5eead4;
  --glass-bg: rgba(15, 20, 25, 0.5);
  --glass-border: rgba(110, 231, 183, 0.2);
}

/* ============================================
   BASE & WRAPPER STYLES
   ============================================ */
.wrapper {
  width: 100%;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: var(--bg-primary);
  color: var(--text-primary);
  transition: background-color 0.3s ease, color 0.3s ease;
}

* {
  box-sizing: border-box;
}

/* ============================================
   NAVBAR - MODERN DESIGN WITH GLASSMORPHISM
   ============================================ */
.navbar {
  position: sticky;
  top: 0;
  z-index: 999;
  background: var(--navbar-bg);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-bottom: 1px solid var(--glass-border);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  padding: clamp(0.75rem, 2vw, 1.5rem) clamp(1rem, 3vw, 2rem);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: clamp(1rem, 2vw, 2rem);
  min-height: auto;
}

/* NAVBAR BRAND */
.navbar-brand {
  flex-shrink: 0;
  display: flex;
  align-items: center;
}

.logo-container {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  text-decoration: none;
  transition: transform 0.3s ease, filter 0.3s ease;
}

.logo-container:hover {
  transform: scale(1.05);
  filter: brightness(1.1);
}

.logo {
  width: clamp(50px, 8vw, 70px);
  height: auto;
  display: block;
}

.logo-text {
  font-size: clamp(1.2rem, 2.5vw, 1.8rem);
  font-weight: 700;
  color: #4ade80;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  display: none;
  font-family: 'Franklin Gothic Medium', Arial, sans-serif;
}

/* NAVBAR MENU - DESKTOP */
.navbar-menu {
  display: flex;
  align-items: center;
  gap: clamp(0.5rem, 1.5vw, 2rem);
  margin: 0;
  flex: 1;
}

.nav-items {
  display: flex;
  align-items: center;
  gap: clamp(0.5rem, 1vw, 1.5rem);
  flex: 1;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.6rem 1.2rem;
  text-decoration: none;
  color: #c8e6c9;
  font-size: clamp(0.9rem, 1.5vw, 1.1rem);
  font-weight: 500;
  border-radius: 8px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  white-space: nowrap;
  background: var(--glass-bg);
}

.nav-link i {
  font-size: 1.1em;
  transition: transform 0.3s ease;
}

.nav-link:hover {
  color: #fff;
  background-color: rgba(110, 231, 183, 0.25);
  transform: translateY(-2px);
  backdrop-filter: blur(10px);
}

.nav-link:hover i {
  transform: scale(1.2) rotate(5deg);
}

.nav-link.active {
  color: #fbbf24;
  background: linear-gradient(135deg, rgba(251, 191, 36, 0.3), rgba(110, 231, 183, 0.2));
  box-shadow: 0 8px 16px rgba(251, 191, 36, 0.15);
  border: 1px solid rgba(251, 191, 36, 0.3);
}

/* THEME TOGGLE BUTTON */
.btn-theme-toggle {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(110, 231, 183, 0.15);
  border: 1px solid rgba(110, 231, 183, 0.3);
  border-radius: 50%;
  color: #fbbf24;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 1.2rem;
}

.btn-theme-toggle:hover {
  background: rgba(110, 231, 183, 0.25);
  transform: rotate(20deg) scale(1.1);
  box-shadow: 0 4px 12px rgba(110, 231, 183, 0.2);
}

/* NAV AUTH SECTION */
.nav-auth-section {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-left: auto;
}

.btn-login {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.6rem 1.2rem;
  background: linear-gradient(135deg, #4ade80, #22c55e);
  color: #172c10;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: clamp(0.9rem, 1.5vw, 1rem);
}

.btn-login:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(74, 222, 128, 0.3);
}

.btn-login i {
  font-size: 1.1em;
}

/* USER INFO */
.user-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem 1rem;
  background: rgba(110, 231, 183, 0.15);
  border-radius: 8px;
  border: 1px solid rgba(110, 231, 183, 0.3);
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
}

.user-info:hover {
  background: rgba(110, 231, 183, 0.25);
  box-shadow: 0 4px 12px rgba(110, 231, 183, 0.15);
}

.user-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: linear-gradient(135deg, #4ade80, #22c55e);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #172c10;
  font-weight: 700;
  font-size: 1.1rem;
  flex-shrink: 0;
}

.user-name {
  color: #c8e6c9;
  font-size: clamp(0.85rem, 1.3vw, 0.95rem);
  font-weight: 500;
}

.btn-logout {
  padding: 0.5rem;
  background: none;
  border: none;
  color: #ff6b6b;
  cursor: pointer;
  font-size: 1.1rem;
  transition: all 0.3s ease;
  border-radius: 6px;
}

.btn-logout:hover {
  background: rgba(255, 107, 107, 0.1);
  transform: scale(1.15);
}

/* ============================================
   HAMBURGER MENU - MOBILE
   ============================================ */
.menu-toggle {
  display: none;
  flex-direction: column;
  gap: 0.4rem;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0.5rem;
  z-index: 1001;
  transition: all 0.3s ease;
}

.hamburger {
  width: 28px;
  height: 3px;
  background: #4ade80;
  border-radius: 2px;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  display: block;
}

.menu-toggle.active .hamburger:nth-child(1) {
  transform: rotate(45deg) translate(10px, 10px);
}

.menu-toggle.active .hamburger:nth-child(2) {
  opacity: 0;
}

.menu-toggle.active .hamburger:nth-child(3) {
  transform: rotate(-45deg) translate(8px, -8px);
}

/* ============================================
   MOBILE MENU
   ============================================ */
.mobile-menu {
  display: none;
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100vh;
  background: var(--navbar-bg);
  backdrop-filter: blur(20px);
  z-index: 998;
  overflow-y: auto;
  transform: translateX(-100%);
  transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  padding-top: clamp(80px, 20vw, 120px);
  border-right: 1px solid var(--glass-border);
}

.mobile-menu.open {
  transform: translateX(0);
}

.mobile-menu-content {
  padding: 2rem 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.mobile-nav-link {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem 1.5rem;
  color: #c8e6c9;
  text-decoration: none;
  border-radius: 8px;
  transition: all 0.3s ease;
  font-size: 1.1rem;
  font-weight: 500;
}

.mobile-nav-link i {
  font-size: 1.3rem;
  min-width: 30px;
}

.mobile-nav-link:hover {
  background: rgba(74, 222, 128, 0.15);
  color: #fff;
  transform: translateX(8px);
}

.mobile-menu-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  z-index: 997;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

/* MOBILE AUTH SECTION */
.mobile-auth-divider {
  height: 1px;
  background: rgba(74, 222, 128, 0.2);
  margin: 1rem 0;
}

.mobile-auth-btn {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-size: 1.05rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.mobile-auth-btn.login {
  background: linear-gradient(135deg, #4ade80, #22c55e);
  color: #172c10;
}

.mobile-auth-btn.login:active {
  transform: scale(0.95);
}

.mobile-auth-btn.logout {
  background: rgba(255, 107, 107, 0.2);
  color: #ff6b6b;
}

.mobile-user-info {
  background: rgba(74, 222, 128, 0.1);
  border-radius: 8px;
  padding: 1rem 1.5rem;
  border: 1px solid rgba(74, 222, 128, 0.2);
}

.mobile-user-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}

.mobile-user-avatar {
  width: 45px;
  height: 45px;
  border-radius: 50%;
  background: linear-gradient(135deg, #4ade80, #22c55e);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #172c10;
  font-weight: 700;
  font-size: 1.2rem;
  flex-shrink: 0;
}

.mobile-user-details {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.mobile-user-name {
  color: #fff;
  font-weight: 600;
  font-size: 1rem;
}

.mobile-user-email {
  color: #a7d8a8;
  font-size: 0.85rem;
}

/* ============================================
   RESPONSIVE BREAKPOINTS
   ============================================ */

/* Tablets y menos */
@media (max-width: 1024px) {
  .logo-text {
    display: block;
  }

  .nav-link span {
    display: none;
  }

  .nav-link {
    padding: 0.5rem 0.75rem;
  }
}

/* Tablets */
@media (max-width: 768px) {
  .navbar {
    padding: 0.75rem 1rem;
  }

  .navbar-menu {
    display: none;
  }

  .menu-toggle {
    display: flex;
    order: 3;
  }

  .mobile-menu {
    display: block;
  }

  .logo {
    width: clamp(45px, 10vw, 60px);
  }

  .logo-text {
    font-size: clamp(1rem, 2vw, 1.4rem);
  }
}

/* Móviles pequeños */
@media (max-width: 480px) {
  .navbar {
    padding: 0.65rem 0.75rem;
    gap: 0.75rem;
  }

  .logo {
    width: clamp(40px, 10vw, 55px);
  }

  .logo-text {
    font-size: clamp(0.9rem, 2vw, 1.2rem);
  }

  .mobile-menu {
    padding-top: clamp(70px, 18vw, 100px);
  }

  .mobile-menu-content {
    padding: 1.5rem 1rem;
    gap: 0.75rem;
  }

  .mobile-nav-link {
    padding: 0.85rem 1.2rem;
    font-size: 1rem;
  }

  .mobile-auth-btn {
    padding: 0.85rem 1.2rem;
    font-size: 0.95rem;
  }
}

/* Móviles muy pequeños */
@media (max-width: 320px) {
  .logo {
    width: clamp(35px, 12vw, 50px);
  }

  .logo-text {
    display: none;
  }

  .mobile-menu-content {
    padding: 1rem 0.75rem;
  }

  .mobile-nav-link,
  .mobile-auth-btn {
    padding: 0.75rem 1rem;
  }

  .mobile-user-header {
    flex-direction: column;
    align-items: flex-start;
  }
}

/* Landscape */
@media (max-height: 600px) and (orientation: landscape) {
  .navbar {
    padding: 0.5rem 1rem;
  }

  .logo {
    width: clamp(35px, 5vh, 50px);
  }

  .mobile-menu {
    padding-top: clamp(50px, 10vh, 80px);
  }
}
</style>