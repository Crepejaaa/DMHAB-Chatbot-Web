<template>
  <div :class="['login-page page-dark-surface min-h-screen flex flex-col font-sans bg-[#FAF9F5] text-[#1E293B]', isDarkMode ? 'dark-mode-page' : '']">
    
    <!-- Header & Hero Section (ส่วนแถบสีเขียวด้านบน) -->
    <div class="bg-[#0D9488] text-white">
      <!-- Top Navbar (ปรับให้ตรงกับ Register) -->
      <div class="border-b border-white/20">
        <div class="container mx-auto px-6 py-4 flex items-center justify-between">
        
        <!-- ฝั่งซ้าย: ปุ่ม Back (ย้อนกลับ) -->
        <div class="flex items-center gap-4">
          <button 
            @click="$router.back()" 
            class="hover:bg-white/20 p-2 rounded-lg transition text-white" 
            :title="$t('login.back')" 
            :aria-label="$t('login.back')"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </button>
        </div>

        <!-- ฝั่งขวา: โลโก้ และ PhuenJaiZone -->
        <div class="flex items-center gap-2.5 cursor-default">
            <img src="/phuenjaizone-logo.jpg" :alt="$t('common.logoAlt')" class="w-10 h-10 object-contain rounded-full" />
            <span class="text-xl font-bold tracking-wide text-white">{{ $t('common.brand') }}</span>
        </div>
      </div>
      </div>

      <!-- Hero Title -->
      <div class="container mx-auto px-6 py-10">
        <div>
          <h1 class="text-3xl font-bold mb-2">{{ $t('login.title') }}</h1>
          <p class="text-sm text-white">{{ $t('login.subtitle') }}</p>
        </div>
      </div>
    </div>

    <!-- Form Section -->
    <main class="flex-1 container mx-auto px-4 pt-10 pb-16 flex justify-center">
      <div class="bg-white border border-gray-200 rounded-2xl w-full max-w-lg py-10 px-8 sm:px-12 relative">
        
        <h2 class="text-center text-xl font-bold text-[#1E293B] mb-8">{{ $t('login.cardTitle') }}</h2>

        <form @submit.prevent="handleLogin" class="space-y-5">
          <!-- Email -->
          <div>
            <label class="block text-sm font-bold text-[#1E293B] mb-1">{{ $t('login.email') }}</label>
            <input v-model="form.email" type="email" :placeholder="$t('login.emailPlaceholder')" required
              class="login-field w-full bg-[#F1F5F9] border border-gray-200 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-[#0D9488] outline-none placeholder-gray-400" />
          </div>

          <!-- Password -->
          <div>
            <label class="block text-sm font-bold text-[#1E293B] mb-1">{{ $t('login.password') }}</label>
            <input v-model="form.password" type="password" :placeholder="$t('login.passwordPlaceholder')" required
              class="login-field w-full bg-[#F1F5F9] border border-gray-200 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-[#0D9488] outline-none placeholder-gray-400" />
          </div>

          <!-- Remember me & Forgot Password -->
          <div class="flex items-center justify-between pt-1">
            <div class="flex items-center">
              <input id="remember" v-model="form.rememberMe" type="checkbox"
                class="w-5 h-5 bg-[#F1F5F9] border-gray-300 rounded text-[#0D9488] focus:ring-[#0D9488]" />
              <label for="remember" class="ml-2 text-sm text-[#1E293B] font-medium">{{ $t('login.remember') }}</label>
            </div>
            
            <!-- Link ไปหน้า forgot-password -->
            <router-link to="/forgot-password" class="text-sm text-[#0D9488] font-bold hover:underline transition">
              {{ $t('login.forgot') }}
            </router-link>
          </div>

          <!-- Error Message -->
          <div v-if="errorMessage" class="text-center pt-2">
            <p class="text-sm font-bold text-red-500">{{ errorMessage }}</p>
          </div>

          <!-- Submit Button (เพิ่มการตั้งค่า Loading ที่นี่) -->
          <div class="pt-4">
            <button 
              type="submit" 
              :disabled="isLoading"
              class="w-full bg-[#0D9488] hover:bg-[#0D9488]/90 text-white font-bold py-3.5 px-4 rounded-lg transition cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <!-- อนิเมชันโหลด SVG (จะแสดงเมื่อ isLoading เป็น true) -->
              <svg v-if="isLoading" class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <!-- เปลี่ยนข้อความอัตโนมัติ -->
              <span>{{ isLoading ? $t('login.loading') : $t('login.title') }}</span>
            </button>
          </div>
          
          <!-- Not a member link -->
          <div class="text-center pt-2">
            <p class="text-sm text-[#64748B]">{{ $t('login.noAccount') }} 
              <router-link to="/register" class="text-[#0D9488] font-bold hover:underline">{{ $t('login.registerHere') }}</router-link>
            </p>
          </div>
        </form>
      </div>
    </main>

    <!-- Footer -->
    <footer class="bg-[#0D9488] text-white py-10 text-sm">
      <div class="container mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <!-- โลโก้ Footer -->
          <div class="flex items-center gap-1 mb-3">
            <div class="w-10 h-10 flex items-center justify-center">
              <img src="/phuenjaizone-logo.jpg" :alt="$t('common.logoAlt')" class="w-full h-full object-contain rounded-full" />
            </div>
            <span class="font-bold text-lg">{{ $t('common.brand') }}</span>
          </div>
          <p class="text-white text-sm leading-relaxed">{{ $t('common.footerDesc') }}</p>
        </div>
        <div>
          <h4 class="font-bold mb-4">{{ $t('common.footerServices') }}</h4>
          <ul class="space-y-2 text-white text-sm">
            <li><router-link to="/daily-checkin" class="hover:underline">{{ $t('common.footerCheckin') }}</router-link></li>
            <li><router-link to="/assessment" class="hover:underline">{{ $t('common.footerService2') }}</router-link></li>
            <li><router-link to="/blog" class="hover:underline">{{ $t('common.footerService3') }}</router-link></li>
          </ul>
        </div>
        <div>
          <h4 class="font-bold mb-4">{{ $t('common.footerContact') }}</h4>
          <ul class="space-y-2 text-white text-sm">
            <li class="flex items-center gap-2"><Mail :size="16" :stroke-width="2" class="shrink-0" aria-hidden="true" /> PhuenJaiZone@gmail.com</li>
          </ul>
        </div>
        <div>
          <h4 class="font-bold mb-4">{{ $t('common.footerHotline') }}</h4>
          <p class="text-white text-sm">{{ $t('blog.footer.hotlineLine') }}</p>
        </div>
      </div>
      <div class="container mx-auto px-6 mt-8 pt-6 border-t border-white/20 text-center text-white text-sm">
        <p>{{ $t('blog.footer.rightsAuth') }}</p>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { Mail } from '@lucide/vue'
import { ref, inject } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/authStore'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const router = useRouter()
const authStore = useAuthStore()
const isDarkMode = inject('isDarkMode', ref(false))

const form = ref({
  email: '',
  password: '',
  rememberMe: false
})
const errorMessage = ref('')
// 1. เพิ่มตัวแปรสำหรับจัดการสถานะการโหลด
const isLoading = ref(false)

const handleLogin = async () => {
  errorMessage.value = ''
  if (!form.value.email || !form.value.password) {
    errorMessage.value = t('login.fillBoth')
    return
  }

  // 2. เปลี่ยนสถานะเป็นกำลังโหลดก่อนเริ่มยิง API
  isLoading.value = true

  try {
    const result = await authStore.login(form.value.email.trim(), form.value.password)
    
    if (result.success) {
      // 👇 [ส่วนที่แก้ไข]: เพิ่มการเช็คสิทธิ์ (Role) หลังล็อกอินผ่าน
      // ดึงค่า role จาก localStorage ที่ authStore น่าจะเซฟไว้ให้ (ถ้าไม่มีให้มองเป็น USER ธรรมดา)
      // ทุก role (รวมถึง ADMIN) ไปหน้า Home — แอดมินเข้า Dashboard ได้จากเมนู "Admin Dashboard" บน navbar
      // ถ้ามี redirect (เช่น มาจากปุ่มเริ่มต้นใช้งาน) ให้กลับไปหน้านั้น ไม่งั้นไปหน้า Home
      const redirect = router.currentRoute.value.query.redirect;
      const isSafeRedirect =
        typeof redirect === 'string' &&
        redirect.startsWith('/') &&
        !redirect.startsWith('//') &&
        !redirect.startsWith('/\\');
      router.push(isSafeRedirect ? redirect : '/');
      
    } else {
      errorMessage.value = result.message
    }
  } finally {
    // 3. ปิดสถานะการโหลดเสมอ ไม่ว่าจะล็อกอินสำเร็จหรือเกิด Error
    isLoading.value = false
  }
}
</script>