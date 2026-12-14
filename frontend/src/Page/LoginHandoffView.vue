<template>
  <div
    :class="[
      'min-h-screen flex items-center justify-center px-4 transition-colors duration-300',
      isDarkMode ? 'bg-[#0F172A] text-slate-100' : 'bg-[#F8FAFC] text-slate-800'
    ]"
  >
    <div
      :class="[
        'w-full max-w-sm rounded-2xl border p-8 text-center shadow-sm space-y-4',
        isDarkMode ? 'bg-[#1E293B] border-slate-700' : 'bg-white border-slate-200'
      ]"
    >
      <div class="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#0D9488]/25 border-t-[#0D9488]"></div>
      <p :class="['text-sm font-medium', isDarkMode ? 'text-slate-200' : 'text-slate-700']">
        {{ $t('auth.handoff.loading') }}
      </p>
    </div>
  </div>
</template>

<script setup>
import { inject, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from '../api/axios'
import { useAuthStore } from '../stores/authStore'

const isDarkMode = inject('isDarkMode')
const router = useRouter()
const authStore = useAuthStore()

const sanitizeRedirect = (raw) => {
  if (typeof raw !== 'string' || !raw.startsWith('/') || raw.startsWith('//') || raw.includes('\\')) {
    return '/chat/topics'
  }
  return raw
}

onMounted(async () => {
  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''))
  const code = (hashParams.get('code') || '').trim()
  const safeRedirect = sanitizeRedirect(hashParams.get('redirect'))

  // ลบ fragment ออกจากแถบที่อยู่ทันทีเพื่อไม่ให้รหัสส่งต่อค้างในประวัติเบราว์เซอร์
  window.history.replaceState(null, '', window.location.pathname + window.location.search)

  if (!code) {
    router.replace({ path: '/login', query: { redirect: safeRedirect } })
    return
  }

  try {
    const res = await axios.post('/api/auth/handoff/redeem', { code })
    if (res.data?.token && authStore.applySession(res.data)) {
      router.replace(safeRedirect)
      return
    }
  } catch {
    // แลกรหัสไม่สำเร็จหรือหมดอายุ — พาไปหน้าเข้าสู่ระบบพร้อม redirect เดิม
  }

  router.replace({ path: '/login', query: { redirect: safeRedirect } })
})
</script>
