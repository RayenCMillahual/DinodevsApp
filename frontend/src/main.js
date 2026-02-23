// src/main.js
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { createAuth0 } from '@auth0/auth0-vue'
import './index.css'
import './styles/animations.css'

const app = createApp(App)

const domain = import.meta.env.VITE_AUTH0_DOMAIN
const clientId = import.meta.env.VITE_AUTH0_CLIENT_ID
const audience = import.meta.env.VITE_AUTH0_AUDIENCE

app.use(
  createAuth0({
    domain,
    clientId,
    authorizationParams: {
      redirect_uri: window.location.origin + '/callback',
      audience,                          // 👈 NECESARIO para pedir access token válido para tu API
      scope: 'openid profile email'
    },
    cacheLocation: 'localstorage',
    useRefreshTokens: false,
  })
)

app.use(router)
app.mount('#app')

