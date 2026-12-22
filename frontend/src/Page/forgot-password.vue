<template>
  <div :class="['page-dark-surface min-h-screen flex flex-col font-sans bg-[#FAF9F5] text-[#1E293B]', isDarkMode ? 'dark-mode-page' : '']">
    
    <!-- Header & Hero Section (ส่วนแถบสีเขียวด้านบน) -->
    <div class="bg-[#0D9488] text-white">
      <!-- Top Navbar -->
      <div class="border-b border-white/20">
        <div class="container mx-auto px-6 py-4 flex items-center justify-between">
        
        <!-- ฝั่งซ้าย: ปุ่ม Back (ย้อนกลับไปหน้า Home) -->
        <div class="flex items-center gap-4">
          <router-link to="/" class="hover:bg-white/20 p-2 rounded-lg transition" :title="$t('forgotPassword.backHome')" :aria-label="$t('forgotPassword.backHome')">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </router-link>
        </div>

        <!-- ฝั่งขวา: โลโก้ และ PhuenJaiZone -->
        <div class="flex items-center gap-2.5 cursor-default">
          <img src="/phuenjaizone-logo.jpg" :alt="$t('common.logoAlt')" class="w-7 h-7 object-contain rounded-full" />
          <span class="text-xl font-bold tracking-wide text-white">{{ $t('common.brand') }}</span>
        </div>
      </div>
      </div>

      <!-- Hero Title -->
      <div class="container mx-auto px-6 py-10">
        <div>
          <h1 class="text-3xl font-bold mb-2">{{ $t('forgotPassword.title') }}</h1>
          <p class="text-sm text-white">{{ $t('forgotPassword.subtitle') }}</p>
        </div>
      </div>
    </div>

    <!-- Form Section -->
    <main class="flex-1 container mx-auto px-4 pt-10 pb-16 flex justify-center">
      <div class="bg-white border border-gray-200 rounded-2xl w-full max-w-lg py-10 px-8 sm:px-12 relative">
        
        <h2 class="text-center text-xl font-bold text-[#1E293B] mb-2">{{ $t('forgotPassword.cardTitle') }}</h2>
        <p class="text-center text-sm text-[#64748B] mb-8 leading-relaxed">
          {{ $t('forgotPassword.description') }}
        </p>

        <form @submit.prevent="handleResetPassword" class="space-y-5">
          <!-- Email Input -->
          <div>
            <label class="block text-sm font-bold text-[#1E293B] mb-1">{{ $t('forgotPassword.email') }}</label>
            <input 
              v-model="email" 
              type="email" 
              :disabled="isLoading"
              :placeholder="$t('forgotPassword.emailPlaceholder')" 
              required
              class="w-full bg-[#F1F5F9] border border-gray-200 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-[#0D9488] outline-none placeholder-gray-400 disabled:opacity-60" 
            />
          </div>

          <!-- แจ้งเตือนสำเร็จ -->
          <div v-if="successMessage" class="p-3.5 rounded-lg bg-[#0D9488]/15 border border-gray-200 text-center">
            <p class="text-sm font-semibold text-[#1E293B]">{{ successMessage }}</p>
          </div>

          <!-- แจ้งเตือนข้อผิดพลาด -->
          <div v-if="errorMessage" class="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-center">
            <p class="text-sm font-semibold text-rose-600">{{ errorMessage }}</p>
          </div>

          <!-- Submit Button -->
          <div class="pt-2">
            <button 
              type="submit" 
              :disabled="isLoading || !email.trim()"
              :class="[
                'w-full font-bold py-3.5 px-4 rounded-lg transition flex items-center justify-center gap-2',
                (isLoading || !email.trim())
                  ? 'bg-gray-100 border border-gray-200 text-[#64748B] cursor-not-allowed'
                  : 'bg-[#0D9488] hover:bg-[#0D9488]/90 text-white cursor-pointer'
              ]"
            >
              <svg v-if="isLoading" class="animate-spin h-5 w-5 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>{{ isLoading ? 'กำลังส่งลิงก์รีเซ็ตรหัสผ่าน...' : $t('forgotPassword.submit') }}</span>
            </button>
          </div>
          
          <!-- Back to Login Link -->
          <div class="text-center pt-3">
            <p class="text-sm text-[#64748B]">
              {{ $t('forgotPassword.remembered') }} 
              <router-link to="/login" class="text-[#0D9488] font-bold hover:underline transition ml-1">
                {{ $t('forgotPassword.backToLogin') }}
              </router-link>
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
          <p class="text-white text-sm leading-relaxed">
            {{ $t('blog.footer.taglineLong') }}
          </p>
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
import { useI18n } from 'vue-i18n'
import axios from '../api/axios'
import { showToast } from '../utils/notify'

const { t } = useI18n()

const isDarkMode = inject('isDarkMode', ref(false))

const email = ref('')
const isLoading = ref(false)
const successMessage = ref('')
const errorMessage = ref('')

const handleResetPassword = async () => {
  if (isLoading.value || !email.value.trim()) return

  isLoading.value = true
  successMessage.value = ''
  errorMessage.value = ''

  try {
    const response = await axios.post('/api/auth/forgot-password', {
      email: email.value.trim()
    })

    const msg = response.data?.message || 'ส่งลิงก์สำหรับรีเซ็ตรหัสผ่านไปยังอีเมลของคุณเรียบร้อยแล้ว'
    successMessage.value = msg
    showToast(msg, 'success')
    email.value = ''
  } catch (error) {
    const errMsg =
      error.response?.data?.error ||
      error.response?.data?.message ||
      t('forgotPassword.genericError') ||
      'ไม่สามารถส่งอีเมลรีเซ็ตรหัสผ่านได้ กรุณาลองใหม่อีกครั้ง'
    errorMessage.value = errMsg
    showToast(errMsg, 'error')
  } finally {
    isLoading.value = false
  }
}
</script>
