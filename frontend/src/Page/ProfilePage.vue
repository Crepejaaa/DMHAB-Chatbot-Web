<template>
  <div :class="['min-h-screen flex flex-col bg-[#FAF9F5] font-sans text-[#1E293B] transition-all duration-200', isDarkMode ? 'dark-mode-page' : '']">
    <!-- 1. Navbar -->
    <nav class="bg-[#0D9488] text-white border-b border-white/20 px-6 py-3 flex justify-between items-center sticky top-0 z-[100]">
      <div class="flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          @click="$router.options.history.state?.back ? $router.back() : $router.push('/')"
          class="hover:bg-white/20 p-2 rounded-lg transition text-white shrink-0 cursor-pointer flex items-center justify-center"
          :title="$t('common.backHome')"
          :aria-label="$t('common.backHome')"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 md:h-6 md:w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </button>

        <router-link to="/" class="flex items-center gap-1.5 sm:gap-2">
          <div class="w-10 h-10 md:w-12 md:h-12 flex items-center justify-center shrink-0">
            <img src="/phuenjaizone-logo.jpg" :alt="$t('common.logoAlt')" class="w-full h-full object-contain rounded-full" />
          </div>
          <span class="text-xl font-bold tracking-wide">{{ $t('common.brand') }}</span>
        </router-link>
      </div>

      <div class="hidden md:flex gap-8 items-center text-sm font-medium">
        <router-link to="/" class="hover:underline underline-offset-4 transition">{{ $t('nav.home') }}</router-link>
        <router-link to="/about" class="hover:underline underline-offset-4 transition">{{ $t('nav.about') }}</router-link>
        <router-link to="/services" class="hover:underline underline-offset-4 transition">{{ $t('nav.services') }}</router-link>
        <router-link to="/blog" class="hover:underline underline-offset-4 transition">{{ $t('nav.blog') }}</router-link>
        <AdminNavLink />
      </div>

      <div class="flex items-center gap-3 text-sm">
        <LanguageSwitcher />

        <div class="hidden md:flex items-center gap-2 mr-2 bg-black/10 px-3 py-1.5 rounded-lg border border-white/20" :title="$t('nav.darkModeTitle')">
          <span class="text-xs font-semibold text-white">{{ $t('nav.darkMode') }}</span>
          <button
            @click="isDarkMode = !isDarkMode"
            :aria-label="$t('profileMenu.toggleDarkMode')"
            :class="isDarkMode ? 'bg-white' : 'bg-black/20'"
            class="relative inline-flex h-5 w-9 items-center rounded-full transition-colors duration-200 focus:outline-none border border-white/30"
          >
            <span
              :class="isDarkMode ? 'translate-x-4 bg-[#1E293B]' : 'translate-x-1 bg-white'"
              class="inline-block h-3 w-3 transform rounded-full transition-transform duration-200"
            ></span>
          </button>
        </div>

        <ProfileMenu />
      </div>
    </nav>

    <!-- 2. Header Banner -->
    <header class="bg-[#0D9488] text-white py-10 px-6 lg:px-12">
      <div class="container mx-auto px-6 lg:px-10 relative z-10">
        <div>
          <div>
            <h1 class="text-3xl md:text-4xl font-bold text-white mb-2 tracking-tight">{{ $t('profile.title') }}</h1>
            <p class="text-sm text-white">{{ $t('profile.quote') }}</p>
          </div>
        </div>
      </div>
    </header>

    <main class="flex-1 max-w-4xl mx-auto w-full px-6 py-10">
      <div :class="['rounded-2xl border px-6 py-8 md:px-10 md:py-10 transition-all duration-200', isDarkMode ? 'bg-[#1E293B] border-slate-700' : 'bg-white border-gray-200']">
        <!-- ส่วนแสดงผลอวตารหลัก (Profile Preview) และ Animal Avatar Selector 5 ตัว -->
        <div class="flex flex-col items-center mb-8">
          <!-- วงกลมใหญ่แสดงอวตารสัตว์ที่เลือก -->
          <div
            :class="['h-28 w-28 sm:h-32 sm:w-32 rounded-full overflow-hidden border-4 border-[#0D9488]/30 flex items-center justify-center transition-all duration-200', isDarkMode ? 'bg-[#0F172A]' : 'bg-[#F1F5F9]']"
            :title="selectedAvatarObj?.label || $t('profile.avatarTitle')"
          >
            <img
              v-if="selectedAvatarObj"
              :src="selectedAvatarObj.src"
              :alt="selectedAvatarObj.label"
              class="h-full w-full object-cover transition-transform duration-200"
            />
          </div>

          <!-- Animal Avatar Selector (สุนัข, แมว, กระต่าย, หมี, นก) -->
          <div class="mt-5 text-center">
            <p :class="['text-sm font-semibold mb-3', isDarkMode ? 'text-slate-300' : 'text-[#64748B]']">
              {{ $t('profile.avatarChoose', { label: selectedAvatarObj?.label }) }}
            </p>
            <div class="flex items-center justify-center gap-3 sm:gap-4">
              <button
                v-for="item in avatarOptions"
                :key="item.id"
                type="button"
                @click="selectAvatar(item.id)"
                :title="item.label"
                :aria-label="item.label"
                :class="[
                  'relative w-12 h-12 sm:w-14 sm:h-14 rounded-full overflow-hidden transition-all duration-200 cursor-pointer focus:outline-none',
                  form.avatar === item.id
                    ? 'ring-4 ring-[#0D9488] ring-offset-2 scale-110'
                    : isDarkMode
                      ? 'opacity-75 hover:opacity-100 ring-1 ring-slate-600 bg-[#0F172A]'
                      : 'opacity-75 hover:opacity-100 ring-1 ring-gray-200 bg-white'
                ]"
              >
                <img :src="item.src" :alt="item.label" class="w-full h-full object-cover" />
              </button>
            </div>
          </div>
        </div>

        <div class="space-y-5">
          <div :class="['rounded-lg border px-4 py-3 transition-colors', isDarkMode ? 'border-slate-700 bg-[#0F172A]' : 'border-gray-200 bg-[#F8FAFC]']">
            <label :class="['block text-sm font-semibold mb-1', isDarkMode ? 'text-slate-300' : 'text-[#1E293B]']">{{ $t('profile.nameLabel') }}</label>
            <input v-model="form.name" :class="['w-full bg-transparent text-lg font-medium outline-none', isDarkMode ? 'text-white placeholder-slate-500' : 'text-[#1E293B] placeholder-gray-400']" :placeholder="$t('profile.namePlaceholder')" />
          </div>

          <div :class="['rounded-lg border px-4 py-3 transition-colors', isDarkMode ? 'border-slate-700 bg-[#0F172A]/70' : 'border-gray-200 bg-[#F8FAFC]']">
            <label :class="['block text-sm font-semibold mb-1', isDarkMode ? 'text-slate-300' : 'text-[#1E293B]']">{{ $t('profile.emailLabel') }}</label>
            <input v-model="form.email" type="email" readonly disabled :title="$t('profile.emailReadonly')" :class="['w-full bg-transparent text-lg font-medium outline-none cursor-not-allowed select-none', isDarkMode ? 'text-slate-400' : 'text-[#64748B]']" placeholder="name@example.com" />
          </div>
          <button
            type="button"
            @click="openPasswordModal"
            :class="['w-full rounded-lg border px-4 py-3 text-base font-bold transition cursor-pointer', isDarkMode ? 'border-[#0D9488] text-[#0D9488] hover:bg-[#0D9488]/20' : 'border-[#0D9488] text-[#0D9488] hover:bg-[#0D9488]/10']"
          >
            {{ $t('profile.resetPassword') }}
          </button>
        </div>

        <div class="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <button
            type="button"
            :disabled="isSaving"
            @click="cancelEdit"
            class="rounded-lg border border-gray-300 bg-white px-4 py-3 text-base font-bold text-[#1E293B] transition hover:bg-gray-50 cursor-pointer disabled:opacity-60"
          >
            {{ $t('profile.cancel') }}
          </button>
          <button
            type="button"
            :disabled="isSaving"
            @click="saveProfile"
            class="rounded-lg bg-[#0D9488] px-4 py-3 text-base font-bold text-white transition hover:bg-[#0D9488]/90 cursor-pointer disabled:opacity-60"
          >
            {{ isSaving ? $t('profile.saving') : $t('profile.save') }}
          </button>
        </div>

        <div
          v-if="authStore.user?.role !== 'ADMIN'"
          :class="['mt-8 pt-6 border-t', isDarkMode ? 'border-slate-700' : 'border-gray-200']"
        >
          <button
            type="button"
            @click="openDeleteModal"
            :class="[
              'w-full rounded-lg border px-4 py-3 text-base font-bold transition cursor-pointer',
              isDarkMode
                ? 'border-rose-400/70 text-rose-400 hover:bg-rose-500/15'
                : 'border-rose-300 text-rose-600 hover:bg-rose-50'
            ]"
          >
            {{ $t('profile.deleteAccount') }}
          </button>
        </div>
      </div>
    </main>

    <footer class="bg-[#0D9488] text-white pt-12 pb-6">
      <div class="max-w-6xl mx-auto px-6 grid md:grid-cols-4 gap-8 pb-8 border-b border-white/20 text-sm">
        <div>
          <div class="flex items-center gap-1 mb-3">
            <img src="/phuenjaizone-logo.jpg" :alt="$t('common.logoAlt')" class="w-10 h-10 object-contain rounded-full" />
            <span class="font-bold text-lg">{{ $t('common.brand') }}</span>
          </div>
          <p class="text-sm text-white leading-relaxed">{{ $t('common.footerDesc') }}</p>
        </div>
        <div>
          <h4 class="font-bold mb-3">{{ $t('common.footerServices') }}</h4>
          <ul class="space-y-2 text-sm text-white">
            <li>{{ $t('common.footerService1') }}</li>
            <li>{{ $t('common.footerService2') }}</li>
            <li>{{ $t('common.footerService3') }}</li>
          </ul>
        </div>
        <div>
          <h4 class="font-bold mb-3">{{ $t('common.footerContact') }}</h4>
          <router-link to="/contact" class="text-sm text-white hover:underline">{{ $t('common.footerContactLink') }}</router-link>
        </div>
        <div>
          <h4 class="font-bold mb-3">{{ $t('common.footerHotline') }}</h4>
          <p class="text-sm text-white">{{ $t('common.hotlineText') }}</p>
        </div>
      </div>
      <div class="text-center text-sm text-white pt-6">{{ $t('common.copyright') }}</div>
    </footer>
    <!-- Modal เปลี่ยนรหัสผ่าน -->
    <div v-if="showPasswordModal" class="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 px-4" @click.self="closePasswordModal">
      <form @submit.prevent="changePassword" :class="['w-full max-w-md rounded-2xl p-6 space-y-4 border', isDarkMode ? 'bg-[#1E293B] text-white border-slate-700' : 'bg-white text-[#1E293B] border-gray-200']">
        <h3 class="text-xl font-bold text-center">{{ $t('profile.resetTitle') }}</h3>

        <div>
          <label :class="['block text-sm font-semibold mb-1', isDarkMode ? 'text-slate-300' : 'text-[#1E293B]']">{{ $t('profile.oldPassword') }}</label>
          <input v-model="passwordForm.oldPassword" type="password" autocomplete="current-password" :placeholder="$t('profile.oldPasswordPlaceholder')" :class="['w-full rounded-lg border px-4 py-2.5 outline-none focus:ring-2 focus:ring-[#0D9488]', isDarkMode ? 'bg-[#0F172A] border-slate-700 text-white placeholder-slate-500' : 'bg-[#F8FAFC] border-gray-200 text-[#1E293B]']" />
          <div class="mt-1 text-right">
            <router-link to="/forgot-password" class="text-xs font-semibold text-[#0D9488] hover:underline">{{ $t('profile.forgotPassword') }}</router-link>
          </div>
        </div>

        <div>
          <label :class="['block text-sm font-semibold mb-1', isDarkMode ? 'text-slate-300' : 'text-[#1E293B]']">{{ $t('profile.newPassword') }}</label>
          <input v-model="passwordForm.newPassword" type="password" autocomplete="new-password" :placeholder="$t('profile.newPasswordPlaceholder')" :class="['w-full rounded-lg border px-4 py-2.5 outline-none focus:ring-2 focus:ring-[#0D9488]', isDarkMode ? 'bg-[#0F172A] border-slate-700 text-white placeholder-slate-500' : 'bg-[#F8FAFC] border-gray-200 text-[#1E293B]']" />
        </div>

        <div>
          <label :class="['block text-sm font-semibold mb-1', isDarkMode ? 'text-slate-300' : 'text-[#1E293B]']">{{ $t('profile.confirmPassword') }}</label>
          <input v-model="passwordForm.confirmPassword" type="password" autocomplete="new-password" :placeholder="$t('profile.confirmPasswordPlaceholder')" :class="['w-full rounded-lg border px-4 py-2.5 outline-none focus:ring-2 focus:ring-[#0D9488]', isDarkMode ? 'bg-[#0F172A] border-slate-700 text-white placeholder-slate-500' : 'bg-[#F8FAFC] border-gray-200 text-[#1E293B]']" />
        </div>

        <p v-if="passwordError" class="text-sm text-red-500">{{ passwordError }}</p>

        <div class="grid grid-cols-2 gap-3 pt-2">
          <button type="button" :disabled="isChangingPassword" @click="closePasswordModal" class="rounded-lg border border-gray-300 bg-white px-4 py-2.5 font-bold text-[#1E293B] hover:bg-gray-50 cursor-pointer disabled:opacity-60">{{ $t('profile.cancel') }}</button>
          <button type="submit" :disabled="isChangingPassword" class="rounded-lg bg-[#0D9488] px-4 py-2.5 font-bold text-white hover:bg-[#0D9488]/90 cursor-pointer disabled:opacity-60">{{ isChangingPassword ? $t('profile.saving') : $t('profile.confirmChange') }}</button>
        </div>
      </form>
    </div>

    <!-- Modal ยืนยันการลบบัญชีถาวร -->
    <div
      v-if="showDeleteModal"
      class="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-account-title"
      @click.self="closeDeleteModal"
    >
      <form
        @submit.prevent="deleteAccount"
        :class="['w-full max-w-md rounded-2xl p-6 space-y-4 border', isDarkMode ? 'bg-[#1E293B] text-white border-slate-700' : 'bg-white text-[#1E293B] border-gray-200']"
      >
        <h3 id="delete-account-title" :class="['text-xl font-bold text-center', isDarkMode ? 'text-rose-400' : 'text-rose-600']">
          {{ $t('profile.deleteTitle') }}
        </h3>

        <p
          :class="[
            'text-sm rounded-lg border p-3 leading-relaxed',
            isDarkMode ? 'bg-rose-950/40 border-rose-500/40 text-rose-200' : 'bg-rose-50 border-rose-200 text-rose-700'
          ]"
        >
          {{ $t('profile.deleteWarning') }}
        </p>

        <div>
          <label for="delete-account-password" :class="['block text-sm font-semibold mb-1', isDarkMode ? 'text-slate-300' : 'text-[#1E293B]']">
            {{ $t('profile.deletePasswordLabel') }}
          </label>
          <input
            id="delete-account-password"
            v-model="deletePassword"
            type="password"
            autocomplete="current-password"
            :disabled="isDeleting"
            :placeholder="$t('profile.deletePasswordLabel')"
            :class="['w-full rounded-lg border px-4 py-2.5 outline-none focus:ring-2 focus:ring-rose-500', isDarkMode ? 'bg-[#0F172A] border-slate-700 text-white placeholder-slate-500' : 'bg-[#F8FAFC] border-gray-200 text-[#1E293B]']"
          />
        </div>

        <p v-if="deleteError" class="text-sm text-rose-500">{{ deleteError }}</p>

        <div class="grid grid-cols-2 gap-3 pt-2">
          <button
            type="button"
            :disabled="isDeleting"
            @click="closeDeleteModal"
            :class="[
              'rounded-lg border px-3 py-2.5 text-sm sm:text-base font-bold transition cursor-pointer disabled:opacity-60',
              isDarkMode ? 'border-slate-600 bg-slate-800 text-white hover:bg-slate-700' : 'border-gray-300 bg-white text-[#1E293B] hover:bg-gray-50'
            ]"
          >
            {{ $t('profile.cancel') }}
          </button>
          <button
            type="submit"
            :disabled="isDeleting"
            class="rounded-lg bg-rose-600 px-3 py-2.5 text-sm sm:text-base font-bold text-white hover:bg-rose-700 transition cursor-pointer disabled:opacity-60"
          >
            {{ isDeleting ? $t('profile.deleting') : $t('profile.deleteConfirm') }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { inject, ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/authStore'
import { showToast } from '../utils/notify'
import axios from '../api/axios'
import ProfileMenu from '../components/ProfileMenu.vue'
import AdminNavLink from '../components/AdminNavLink.vue'
import LanguageSwitcher from '../components/LanguageSwitcher.vue'

import dogAvatar from '../assets/avatars/dog.png'
import catAvatar from '../assets/avatars/cat.png'
import rabbitAvatar from '../assets/avatars/rabbit.png'
import bearAvatar from '../assets/avatars/bear.png'
import birdAvatar from '../assets/avatars/bird.png'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const router = useRouter()

const isDarkMode = inject('isDarkMode')
const authStore = useAuthStore()
const isSaving = ref(false)

// รายการอวตารสัตว์ 5 ตัว (เหมือนในหน้า RegisterView.vue)
const avatarOptions = computed(() => ([
  { id: 'avatar_dog', label: t('profile.avatarDog'), src: dogAvatar },
  { id: 'avatar_cat', label: t('profile.avatarCat'), src: catAvatar },
  { id: 'avatar_rabbit', label: t('profile.avatarRabbit'), src: rabbitAvatar },
  { id: 'avatar_bear', label: t('profile.avatarBear'), src: bearAvatar },
  { id: 'avatar_bird', label: t('profile.avatarBird'), src: birdAvatar },
]))

const normalizeAvatarId = (value) => {
  if (typeof value === 'string' && avatarOptions.value.some((item) => item.id === value)) {
    return value
  }
  return 'avatar_dog'
}

const form = ref({
  name: authStore.user?.name || authStore.user?.username || authStore.displayName || t('auth.defaultUser'),
  email: authStore.user?.email || authStore.userEmail || 'user@example.com',
  avatar: normalizeAvatarId(authStore.user?.avatar || authStore.user?.avatarUrl)
})

const selectedAvatarObj = computed(() => {
  return avatarOptions.value.find((item) => item.id === form.value.avatar) || avatarOptions.value[0]
})

const selectAvatar = (avatarId) => {
  form.value.avatar = avatarId
}

const saveProfile = async () => {
  if (isSaving.value) return
  isSaving.value = true
  try {
    const result = await authStore.updateUserProfile({
      name: form.value.name.trim(),
      username: form.value.name.trim(),
      email: form.value.email.trim(),
      avatar: form.value.avatar,
      avatarUrl: form.value.avatar
    })

    if (result?.success === false) {
      showToast(result.message || t('auth.profileUpdateFailed'), 'error')
      return
    }

    showToast(t('auth.profileSaved'), 'success')
  } finally {
    isSaving.value = false
  }
}

const cancelEdit = () => {
  const currentUser = authStore.user || {}
  form.value = {
    name: currentUser.name || currentUser.username || authStore.displayName || t('auth.defaultUser'),
    email: currentUser.email || authStore.userEmail || 'user@example.com',
    avatar: normalizeAvatarId(currentUser.avatar || currentUser.avatarUrl)
  }
}

// ===== รีเซ็ต/เปลี่ยนรหัสผ่าน =====
const showPasswordModal = ref(false)
const isChangingPassword = ref(false)
const passwordError = ref('')
const passwordForm = ref({ oldPassword: '', newPassword: '', confirmPassword: '' })

const openPasswordModal = () => {
  passwordForm.value = { oldPassword: '', newPassword: '', confirmPassword: '' }
  passwordError.value = ''
  showPasswordModal.value = true
}

const closePasswordModal = () => {
  if (isChangingPassword.value) return
  showPasswordModal.value = false
}

const changePassword = async () => {
  const { oldPassword, newPassword, confirmPassword } = passwordForm.value
  passwordError.value = ''
  if (!oldPassword || !newPassword || !confirmPassword) {
    passwordError.value = t('profile.passwordRequired')
    return
  }
  if (newPassword.length < 8) {
    passwordError.value = t('profile.passwordTooShort')
    return
  }
  if (newPassword !== confirmPassword) {
    passwordError.value = t('profile.passwordMismatch')
    return
  }

  isChangingPassword.value = true
  try {
    await axios.put('/api/change-password', { oldPassword, newPassword, confirmPassword })
    showPasswordModal.value = false
    showToast(t('profile.passwordChanged'), 'success')
  } catch (error) {
    passwordError.value = error.response?.data?.error || t('profile.passwordChangeFailed')
  } finally {
    isChangingPassword.value = false
  }
}

// ===== ลบบัญชีถาวร =====
const showDeleteModal = ref(false)
const isDeleting = ref(false)
const deletePassword = ref('')
const deleteError = ref('')

const openDeleteModal = () => {
  deletePassword.value = ''
  deleteError.value = ''
  showDeleteModal.value = true
}

const closeDeleteModal = () => {
  if (isDeleting.value) return
  deletePassword.value = ''
  deleteError.value = ''
  showDeleteModal.value = false
}

const deleteAccount = async () => {
  if (isDeleting.value) return
  deleteError.value = ''
  if (!deletePassword.value || !deletePassword.value.trim()) {
    deleteError.value = t('profile.deletePasswordLabel')
    return
  }

  isDeleting.value = true
  try {
    await axios.delete('/api/profile', { data: { password: deletePassword.value } })
    deletePassword.value = ''
    showDeleteModal.value = false
    authStore.logout()
    await router.push('/')
    showToast(t('profile.deleteSuccess'), 'success')
  } catch (error) {
    deleteError.value = error.response?.data?.error || t('profile.deleteFailed')
  } finally {
    isDeleting.value = false
  }
}

onMounted(() => {
  const storedUser = JSON.parse(localStorage.getItem('user') || 'null')
  const sourceUser = storedUser || authStore.user || {}
  form.value = {
    name: sourceUser.name || sourceUser.username || sourceUser.email?.split('@')[0] || t('auth.defaultUser'),
    email: sourceUser.email || form.value.email,
    avatar: normalizeAvatarId(sourceUser.avatar || sourceUser.avatarUrl)
  }
})
</script>
