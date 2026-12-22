<template>
  <div :class="['min-h-screen bg-[#FAF9F5] font-sans text-[#1E293B] transition-all duration-200 overflow-x-hidden', isDarkMode ? 'dark-mode-page' : '']">

    <!-- 1. Navbar (เหมือน HomeView) -->
    <nav class="bg-[#0D9488] text-white border-b border-white/20 px-6 py-3 flex justify-between items-center sticky top-0 z-50">
      <div class="flex items-center gap-3">
        <button 
          @click="$router.back()" 
          class="hover:bg-white/20 p-2 rounded-lg transition text-white" 
          :title="$t('common.back')" 
          :aria-label="$t('common.back')"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </button>
        <div class="w-12 h-12 flex items-center justify-center">
          <img src="/phuenjaizone-logo.jpg" :alt="$t('common.logoAlt')" class="w-full h-full object-contain rounded-full" />
        </div>
      </div>

      <div class="hidden md:flex gap-8 items-center text-sm font-medium">
        <router-link to="/" class="hover:underline underline-offset-4 transition">{{ $t('nav.home') }}</router-link>
        <router-link to="/about" class="hover:underline underline-offset-4 transition">{{ $t('nav.about') }}</router-link>
        <router-link to="/services" class="hover:underline underline-offset-4 transition">{{ $t('nav.services') }}</router-link>
        <router-link to="/blog" class="hover:underline underline-offset-4 transition">{{ $t('nav.blog') }}</router-link>
        <AdminNavLink />
      </div>
      
      <div class="flex gap-3 items-center text-sm">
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

    <!-- 2. Hero Banner -->
    <section class="bg-[#0D9488] text-white">
      
      <div class="max-w-6xl mx-auto px-6 py-10">
        <h1 class="text-3xl md:text-4xl font-bold mb-3">{{ $t('contact.title') }}</h1>
        <p class="text-sm md:text-base text-white max-w-2xl leading-relaxed">
          {{ $t('contact.heroText') }}
        </p>
      </div>
    </section>

    <!-- 3. Contact Content Section -->
    <section class="max-w-6xl mx-auto px-6 py-16">
      <div class="grid md:grid-cols-2 gap-12 items-start">

        <!-- ฝั่งซ้าย: ข้อมูลติดต่อ -->
        <div>
          <h2 class="text-2xl md:text-3xl font-bold text-[#1E293B] mb-8 leading-snug">
            <span class="whitespace-pre-line">{{ $t('contact.listenTitle') }}</span>
          </h2>

          <!-- Chatbot CTA Card -->
          <div class="bg-white border border-gray-200 rounded-2xl p-5 mb-10 max-w-sm">
            <div class="flex items-center justify-between gap-4">
              <div class="flex-1">
                <p class="text-sm font-medium text-[#1E293B]">{{ $t('contact.chatWith') }}</p>
              </div>
              <div class="w-8 h-8 flex items-center justify-center text-[#64748B] hover:text-[#1E293B] transition cursor-pointer">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
            <button type="button" class="mt-4 bg-[#0D9488] text-white px-6 py-2.5 rounded-lg text-base font-semibold transition-all cursor-pointer hover:bg-[#0D9488]/90">
              {{ $t('contact.startChat') }}
            </button>
          </div>
        </div>

        <!-- ฝั่งขวา: แบบฟอร์มติดต่อกลับ -->
        <div>
          <h2 class="text-2xl font-bold text-[#1E293B] mb-8 text-center">{{ $t('contact.formTitle') }}</h2>
          
          <form @submit.prevent="handleSubmit" class="space-y-5">
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-semibold text-[#1E293B] mb-2">{{ $t('contact.firstName') }}</label>
                <input 
                  v-model="form.firstName"
                  @input="filterTextOnly('firstName')"
                  type="text" 
                  :placeholder="$t('contact.firstNamePlaceholder')" 
                  class="w-full px-4 py-3 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0D9488]/40 focus:border-[#0D9488] transition placeholder-[#94A3B8]"
                />
              </div>
              <div>
                <label class="block text-sm font-semibold text-[#1E293B] mb-2">{{ $t('contact.lastName') }}</label>
                <input 
                  v-model="form.lastName"
                  @input="filterTextOnly('lastName')"
                  type="text" 
                  :placeholder="$t('contact.lastNamePlaceholder')" 
                  class="w-full px-4 py-3 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0D9488]/40 focus:border-[#0D9488] transition placeholder-[#94A3B8]"
                />
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-semibold text-[#1E293B] mb-2">{{ $t('contact.email') }}</label>
                <input 
                  v-model="form.email"
                  @input="filterEmailOnly"
                  type="email" 
                  placeholder="email@domain.com" 
                  class="w-full px-4 py-3 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0D9488]/40 focus:border-[#0D9488] transition placeholder-[#94A3B8]"
                />
              </div>
              <div>
                <label class="block text-sm font-semibold text-[#1E293B] mb-2">{{ $t('contact.phone') }}</label>
                <input 
                  v-model="form.phone"
                  @input="filterNumberOnly"
                  type="tel" 
                  placeholder="+21 228xxxx" 
                  class="w-full px-4 py-3 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0D9488]/40 focus:border-[#0D9488] transition placeholder-[#94A3B8]"
                />
              </div>
            </div>

            <div>
              <label class="block text-sm font-semibold text-[#1E293B] mb-2">{{ $t('contact.subject') }}</label>
              <textarea 
                v-model="form.subject"
                rows="5" 
                :placeholder="$t('contact.subjectPlaceholder')" 
                class="w-full px-4 py-3 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0D9488]/40 focus:border-[#0D9488] transition resize-none placeholder-[#94A3B8]"
              ></textarea>
            </div>

            <button 
              type="submit"
              disabled
              class="bg-gray-100 border border-gray-200 text-[#64748B] px-8 py-3 rounded-lg text-base font-semibold cursor-not-allowed"
            >
              {{ $t('contact.send') }}
            </button>
          </form>

          <div
            role="note"
            class="mt-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 leading-relaxed"
          >
            {{ $t('contact.formUnavailableNotice') }}
          </div>
        </div>

      </div>
    </section>

    <!-- 4. Footer (เหมือน HomeView) -->
    <footer class="bg-[#0D9488] text-white pt-12 pb-6 mt-10">
      <div class="max-w-6xl mx-auto px-6 grid md:grid-cols-4 gap-8 pb-8 border-b border-white/20 text-sm">
        <div>
          <!-- โลโก้ Footer -->
          <div class="flex items-center gap-1 mb-3">
            <div class="w-10 h-10 flex items-center justify-center">
              <img src="/phuenjaizone-logo.jpg" :alt="$t('common.logoAlt')" class="w-full h-full object-contain rounded-full" />
            </div>
            <span class="font-bold text-lg">{{ $t('common.brand') }}</span>
          </div>
          <p class="text-sm text-white leading-relaxed">{{ $t('common.footerDesc') }}</p>
        </div>
        <div>
          <h4 class="font-bold mb-3">{{ $t('common.footerServices') }}</h4>
          <ul class="space-y-2 text-sm text-white">
            <li><router-link to="/chat/topics" class="hover:underline">{{ $t('common.footerService1') }}</router-link></li>
            <li><router-link to="/assessment" class="hover:underline">{{ $t('common.footerService2') }}</router-link></li>
            <li><router-link to="/blog" class="hover:underline">{{ $t('common.footerService3') }}</router-link></li>
          </ul>
        </div>
        <div>
          <h4 class="font-bold mb-3">{{ $t('common.footerContact') }}</h4>
          <p class="text-sm text-white">{{ $t('contact.hotlineText') }}</p>
        </div>
        <div>
          <h4 class="font-bold mb-3">{{ $t('common.footerHotline') }}</h4>
          <p class="text-sm text-white">{{ $t('contact.hotlineText') }}</p>
        </div>
      </div>
      <div class="max-w-6xl mx-auto px-6 pt-6 flex flex-col items-center gap-4">
        <p class="text-sm text-white">{{ $t('contact.rights') }}</p>
      </div>
    </footer>

  </div>
</template>

<script setup>
import { inject, ref } from 'vue'
import ProfileMenu from '../components/ProfileMenu.vue'
import AdminNavLink from '../components/AdminNavLink.vue'
import LanguageSwitcher from '../components/LanguageSwitcher.vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const isDarkMode = inject('isDarkMode')

const form = ref({
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  subject: ''
})

const handleSubmit = () => {
  return
}

// ฟังก์ชัน filter input
const filterTextOnly = (field) => {
  // อนุญาตเฉพาะตัวอักษร (ไทย, อังกฤษ) และช่องว่าง
  form.value[field] = form.value[field].replace(/[^a-zA-Zก-๙เแโใไำะัิีึืุูํ็่้๊๋ ]/g, '')
}

const filterEmailOnly = () => {
  // อนุญาตเฉพาะตัวอักษรภาษาอังกฤษ, ตัวเลข และอักขระพิเศษสำหรับ email (@._-+)
  form.value.email = form.value.email.replace(/[^a-zA-Z0-9@._\-+]/g, '')
}

const filterNumberOnly = () => {
  // อนุญาตเฉพาะตัวเลข
  form.value.phone = form.value.phone.replace(/[^0-9]/g, '')
}
</script>
