// src/main.js
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import i18n from './i18n'
import router from './router' //  1. ต้องนำเข้า router ที่เราสร้างไว้
import '@fontsource/ibm-plex-sans-thai/400.css'
import '@fontsource/ibm-plex-sans-thai/500.css'
import '@fontsource/ibm-plex-sans-thai/600.css'
import '@fontsource/ibm-plex-sans-thai/700.css'
import './style.css' // (นำเข้า Tailwind )

const CHUNK_RELOAD_KEY = 'phuenjai_chunk_reload_at'
const CHUNK_RELOAD_COOLDOWN_MS = 10_000
const CHUNK_ERROR_PATTERNS = [
  'Failed to fetch dynamically imported module',
  'Importing a module script failed',
  'error loading dynamically imported module',
]

const isChunkLoadError = (error) => {
  const message = String(error?.message || error || '')
  return CHUNK_ERROR_PATTERNS.some((pattern) => message.includes(pattern))
}

const canReloadAfterChunkError = () => {
  try {
    const last = Number(sessionStorage.getItem(CHUNK_RELOAD_KEY) || 0)
    const now = Date.now()
    if (last && now - last < CHUNK_RELOAD_COOLDOWN_MS) {
      return false
    }
    sessionStorage.setItem(CHUNK_RELOAD_KEY, String(now))
    return true
  } catch {
    return false
  }
}

window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault()
  if (canReloadAfterChunkError()) {
    window.location.reload()
  }
})

router.onError((error, to) => {
  if (isChunkLoadError(error) && canReloadAfterChunkError()) {
    if (to && typeof to.fullPath === 'string' && to.fullPath.startsWith('/')) {
      window.location.assign(to.fullPath)
    } else {
      window.location.reload()
    }
  }
})

const app = createApp(App)

app.use(createPinia())
app.use(i18n) // ระบบหลายภาษา TH | EN
app.use(router) //  2. บรรทัดนี้สำคัญที่สุด! ถ้าไม่มีบรรทัดนี้ ปุ่มจะกดไม่ไป

app.mount('#app')