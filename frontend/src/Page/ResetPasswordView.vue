<template>
  <div :class="['page-dark-surface min-h-screen flex flex-col font-sans bg-[#FAF9F5] text-[#1E293B]', isDarkMode ? 'dark-mode-page' : '']">
    
    <!-- Header & Hero Section -->
    <div class="bg-[#0D9488] text-white">
      <!-- Top Navbar -->
      <div class="border-b border-white/20">
        <div class="container mx-auto px-6 py-4 flex items-center justify-between">
        <div class="flex items-center gap-4">
          <router-link to="/login" class="hover:bg-white/20 p-2 rounded-lg transition" title="กลับไปหน้าเข้าสู่ระบบ" aria-label="กลับไปหน้าเข้าสู่ระบบ">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </router-link>
        </div>

        <div class="flex items-center gap-2.5 cursor-default">
          <img src="/phuenjaizone-logo.jpg" alt="PhuenJaiZone Logo" class="w-7 h-7 object-contain rounded-full" />
          <span class="text-xl font-bold tracking-wide text-white">PhuenJaiZone</span>
        </div>
      </div>
      </div>

      <!-- Hero Title -->
      <div class="container mx-auto px-6 py-10">
        <div>
          <h1 class="text-3xl font-bold mb-2">ตั้งรหัสผ่านใหม่</h1>
          <p class="text-sm text-white">กำหนดรหัสผ่านใหม่เพื่อความปลอดภัยของบัญชีคุณ</p>
        </div>
      </div>
    </div>

    <!-- Form Section -->
    <main class="flex-1 container mx-auto px-4 pt-10 pb-16 flex justify-center">
      <div class="bg-white border border-gray-200 rounded-2xl w-full max-w-lg py-10 px-8 sm:px-12 relative">
        
        <h2 class="text-center text-xl font-bold text-[#1E293B] mb-2">กำหนดรหัสผ่านใหม่</h2>
        <p class="text-center text-sm text-[#64748B] mb-8 leading-relaxed">
          กรุณากรอกรหัสผ่านใหม่ความยาวอย่างน้อย 8 ตัวอักษร และยืนยันรหัสผ่านให้ตรงกัน
        </p>

        <!-- กรณีไม่พบ Token ใน URL -->
        <div v-if="!resetToken" class="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-center space-y-3">
          <p class="text-sm font-semibold text-amber-700">
            ไม่พบรหัสยืนยัน (Token) สำหรับตั้งรหัสผ่านใหม่ หรือลิงก์ไม่สมบูรณ์
          </p>
          <router-link
            to="/forgot-password"
            class="inline-block px-5 py-2.5 bg-[#0D9488] hover:bg-[#0D9488]/90 text-white text-base font-bold rounded-lg transition"
          >
            ขอรับลิงก์รีเซ็ตรหัสผ่านใหม่
          </router-link>
        </div>

        <form v-else @submit.prevent="handleConfirmReset" class="space-y-5">
          <!-- รหัสผ่านใหม่ -->
          <div>
            <label class="block text-sm font-bold text-[#1E293B] mb-1">รหัสผ่านใหม่ (New Password)</label>
            <div class="relative">
              <input
                v-model="newPassword"
                :type="showPassword ? 'text' : 'password'"
                minlength="8"
                :disabled="isLoading"
                placeholder="กรอกรหัสผ่านใหม่ อย่างน้อย 8 ตัวอักษร"
                required
                class="w-full bg-[#F1F5F9] border border-gray-200 rounded-lg pl-4 pr-11 py-3 text-sm focus:ring-2 focus:ring-[#0D9488] outline-none placeholder-gray-400 disabled:opacity-60"
              />
              <button
                type="button"
                @click="showPassword = !showPassword"
                :title="showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'"
                :aria-label="showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'"
                class="absolute inset-y-0 right-0 flex items-center pr-3.5 text-[#64748B] hover:text-[#0D9488] transition-colors cursor-pointer focus:outline-none"
              >
                <svg v-if="showPassword" xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                </svg>
              </button>
            </div>
          </div>

          <!-- ยืนยันรหัสผ่านใหม่ -->
          <div>
            <label class="block text-sm font-bold text-[#1E293B] mb-1">ยืนยันรหัสผ่านใหม่ (Confirm Password)</label>
            <div class="relative">
              <input
                v-model="confirmPassword"
                :type="showConfirmPassword ? 'text' : 'password'"
                minlength="8"
                :disabled="isLoading"
                placeholder="กรอกรหัสผ่านใหม่อีกครั้ง"
                required
                class="w-full bg-[#F1F5F9] border border-gray-200 rounded-lg pl-4 pr-11 py-3 text-sm focus:ring-2 focus:ring-[#0D9488] outline-none placeholder-gray-400 disabled:opacity-60"
              />
              <button
                type="button"
                @click="showConfirmPassword = !showConfirmPassword"
                :title="showConfirmPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'"
                :aria-label="showConfirmPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'"
                class="absolute inset-y-0 right-0 flex items-center pr-3.5 text-[#64748B] hover:text-[#0D9488] transition-colors cursor-pointer focus:outline-none"
              >
                <svg v-if="showConfirmPassword" xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                </svg>
              </button>
            </div>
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
              :disabled="isLoading || !newPassword || !confirmPassword"
              :class="[
                'w-full font-bold py-3.5 px-4 rounded-lg transition flex items-center justify-center gap-2',
                (isLoading || !newPassword || !confirmPassword)
                  ? 'bg-gray-100 border border-gray-200 text-[#64748B] cursor-not-allowed'
                  : 'bg-[#0D9488] hover:bg-[#0D9488]/90 text-white cursor-pointer'
              ]"
            >
              <svg v-if="isLoading" class="animate-spin h-5 w-5 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>{{ isLoading ? 'กำลังบันทึกรหัสผ่านใหม่...' : 'บันทึกรหัสผ่านใหม่' }}</span>
            </button>
          </div>

          <!-- Back to Login Link -->
          <div class="text-center pt-3">
            <p class="text-sm text-[#64748B]">
              กลับไปยังหน้า
              <router-link to="/login" class="text-[#0D9488] font-bold hover:underline transition ml-1">
                เข้าสู่ระบบ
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
          <div class="flex items-center gap-1 mb-3">
            <div class="w-10 h-10 flex items-center justify-center">
              <img src="/phuenjaizone-logo.jpg" alt="PhuenJaiZone Logo" class="w-full h-full object-contain rounded-full" />
            </div>
            <span class="font-bold text-lg">PhuenJaiZone</span>
          </div>
          <p class="text-white text-sm leading-relaxed">
            ผู้ช่วยประเมินสุขภาพจิตประจำวัน ให้คุณอุ่นใจได้เสมอ
          </p>
        </div>
        <div>
          <h4 class="font-bold mb-4">Services</h4>
          <ul class="space-y-2 text-white text-sm">
            <li><router-link to="/daily-checkin" class="hover:underline">Daily Check-in</router-link></li>
            <li><router-link to="/assessment" class="hover:underline">Personalized Feedback</router-link></li>
            <li><router-link to="/blog" class="hover:underline">Self-Care Resource Library</router-link></li>
          </ul>
        </div>
        <div>
          <h4 class="font-bold mb-4">Contact</h4>
          <ul class="space-y-2 text-white text-sm">
            <li class="flex items-center gap-2"><Mail :size="16" :stroke-width="2" class="shrink-0" aria-hidden="true" /> PhuenJaiZone@gmail.com</li>
          </ul>
        </div>
        <div>
          <h4 class="font-bold mb-4">Hotline</h4>
          <p class="text-white text-sm">1323 (สายด่วนสุขภาพจิต)</p>
        </div>
      </div>
      <div class="container mx-auto px-6 mt-8 pt-6 border-t border-white/20 text-center text-white text-sm">
        <p>© PhuenJaiZone 2024. All rights reserved.</p>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { Mail } from '@lucide/vue'
import { ref, computed, inject } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from '../api/axios'
import { showToast } from '../utils/notify'

const route = useRoute()
const router = useRouter()
const isDarkMode = inject('isDarkMode', ref(false))

const resetToken = computed(() => {
  const qToken = route.query.token
  const pToken = route.params.token
  const raw = Array.isArray(qToken) ? qToken[0] : (qToken || pToken || '')
  return typeof raw === 'string' ? raw.trim() : ''
})

const newPassword = ref('')
const confirmPassword = ref('')
const showPassword = ref(false)
const showConfirmPassword = ref(false)
const isLoading = ref(false)
const successMessage = ref('')
const errorMessage = ref('')

const handleConfirmReset = async () => {
  if (isLoading.value) return
  errorMessage.value = ''
  successMessage.value = ''

  if (!resetToken.value) {
    errorMessage.value = 'ไม่พบรหัสยืนยัน (Token) กรุณาคลิกลิงก์จากอีเมลใหม่อีกครั้ง'
    return
  }

  if (newPassword.value.length < 8) {
    errorMessage.value = 'รหัสผ่านใหม่ต้องมีความยาวอย่างน้อย 8 ตัวอักษร'
    return
  }

  if (newPassword.value !== confirmPassword.value) {
    errorMessage.value = 'รหัสผ่านใหม่และการยืนยันรหัสผ่านไม่ตรงกัน'
    return
  }

  isLoading.value = true
  try {
    const response = await axios.post('/api/auth/reset-password', {
      token: resetToken.value,
      newPassword: newPassword.value,
      confirmPassword: confirmPassword.value
    })

    const msg = response.data?.message || 'ตั้งรหัสผ่านใหม่สำเร็จ กรุณาเข้าสู่ระบบด้วยรหัสผ่านใหม่ของคุณ'
    successMessage.value = msg
    showToast(msg, 'success')
    router.push('/login')
  } catch (error) {
    const errMsg =
      error.response?.data?.error ||
      error.response?.data?.message ||
      'ลิงก์รีเซ็ตรหัสผ่านไม่ถูกต้องหรือหมดอายุแล้ว กรุณาขอรีเซ็ตรหัสผ่านใหม่อีกครั้ง'
    errorMessage.value = errMsg
    showToast(errMsg, 'error')
  } finally {
    isLoading.value = false
  }
}
</script>

