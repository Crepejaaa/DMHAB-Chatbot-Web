<template>
  <div :class="['min-h-screen flex flex-col bg-[#FAF9F5] font-sans text-[#1E293B] transition-all duration-500', isDarkMode ? 'dark-mode-page' : '']">

    <!-- 1. Navbar -->
    <nav class="bg-gradient-to-r from-[#045F54] via-[#0D9488] to-[#059669] text-white px-6 py-3 flex justify-between items-center shadow-md sticky top-0 z-[100]">
      <div class="flex items-center gap-2 sm:gap-3">

        <router-link to="/" class="flex items-center gap-1.5 sm:gap-2">
          <!-- โลโก้ Navbar -->
          <div class="w-10 h-10 md:w-12 md:h-12 flex items-center justify-center shrink-0">
            <img src="/phuenjaizone-logo.jpg" :alt="$t('common.logoAlt')" class="w-full h-full object-contain rounded-full" />
          </div>
          <span class="text-xl font-bold tracking-wide">{{ $t('common.brand') }}</span>
        </router-link>
      </div>
      
      <div class="hidden md:flex gap-8 items-center text-sm font-medium">
        <router-link to="/" exact class="hover:text-[#D1FAE5] transition" active-class="text-white font-bold underline decoration-2 underline-offset-4">{{ $t('nav.home') }}</router-link>
        <router-link to="/about" class="hover:text-[#D1FAE5] transition" active-class="text-white font-bold underline decoration-2 underline-offset-4">{{ $t('nav.about') }}</router-link>
        <router-link to="/services" class="hover:text-[#D1FAE5] transition" active-class="text-white font-bold underline decoration-2 underline-offset-4">{{ $t('nav.services') }}</router-link>
        <router-link to="/blog" class="hover:text-[#D1FAE5] transition" active-class="text-white font-bold underline decoration-2 underline-offset-4">{{ $t('nav.blog') }}</router-link>
        <AdminNavLink />
      </div>
      
      <div class="flex gap-3 items-center text-sm">
        <LanguageSwitcher />

        <div class="hidden md:flex items-center gap-2 mr-2 bg-black/10 px-3 py-1.5 rounded-full border border-white/20 shadow-sm" :title="$t('nav.darkModeTitle')">
          <span class="text-xs font-semibold text-white">{{ $t('nav.darkMode') }}</span>
          <button
            @click="isDarkMode = !isDarkMode"
            :class="isDarkMode ? 'bg-white' : 'bg-[#045F54]'"
            class="relative inline-flex h-5 w-9 items-center rounded-full transition-colors duration-300 focus:outline-none shadow-inner border border-white/30"
          >
            <span
              :class="isDarkMode ? 'translate-x-4 bg-[#1E293B]' : 'translate-x-1 bg-white'"
              class="inline-block h-3 w-3 transform rounded-full transition-transform duration-300"
            ></span>
          </button>
        </div>

        <ProfileMenu />
      </div>
    </nav>

    <!-- 2. Green Banner Header -->
    <header class="bg-gradient-to-r from-[#045F54] via-[#0D9488] to-[#059669] text-white pt-4 pb-16 px-6 lg:px-12 relative overflow-hidden shadow-md">
      <!-- Background Decorative Curve Line -->
      <div class="absolute right-0 top-0 w-1/2 h-full opacity-10 pointer-events-none">
        <svg viewBox="0 0 500 500" class="w-full h-full">
          <path d="M 0,250 C 150,100 350,400 500,250" fill="none" stroke="currentColor" stroke-width="8"/>
        </svg>
      </div>

      <!-- Page Title Header -->
      <div class="container mx-auto px-6 lg:px-10 pt-6 pb-20 relative z-10">
        <div class="flex gap-4 items-stretch">
          <div class="w-1.5 bg-white/80 rounded-full"></div>
          <div>
            <h1 class="text-3xl md:text-4xl font-extrabold text-white mb-3 tracking-tight">
              {{ $t('services.title') }}
            </h1>
            <p class="text-xs md:text-sm text-[#D1FAE5] max-w-2xl leading-relaxed italic">
              {{ $t('services.heroLine1') }}<br />
              {{ $t('services.heroLine2') }}<br />
              {{ $t('services.heroLine3') }}
            </p>
          </div>
        </div>
      </div>
    </header>

    <!-- 2. Main Services Content -->
    <main class="flex-1 w-full max-w-5xl mx-auto px-6 py-16">
      <div class="text-center">
        <h4 class="text-sm font-bold text-[#0D9488] mb-2 uppercase tracking-wider">{{ $t('services.title') }}</h4>
        <h2 class="text-3xl md:text-4xl font-extrabold text-[#1E293B] mb-14">{{ $t('services.sectionTitle') }}</h2>

        <!-- Services Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
          <!-- Render Cards from Data -->
          <div 
            v-for="(service, index) in servicesList" 
            :key="index"
            class="bg-[#4b4b4b] rounded-[2rem] aspect-[4/3] flex flex-col items-center justify-center p-8 text-white shadow-xl hover:scale-105 transition-transform duration-300"
          >
            <h3 class="text-xl md:text-2xl font-bold mb-4">{{ service.title }}</h3>
            <p class="text-gray-300 text-sm mb-8 text-center px-4">{{ service.description }}</p>
            
            <!-- ปุ่มเข้าใช้งาน หรือ ดูรายละเอียด -->
            <div class="flex flex-col sm:flex-row items-center gap-3">
              <button
                v-if="service.route && service.id === 'assessment'"
                type="button"
                @click="startAssessment"
                class="bg-gradient-to-r from-[#045F54] to-[#0D9488] text-white px-6 py-2 rounded-full text-sm font-semibold hover:opacity-90 transition shadow-md inline-block"
              >
                {{ service.buttonText || $t('services.getStarted') }}
              </button>
              <router-link
                v-else-if="service.route"
                :to="service.route"
                class="bg-gradient-to-r from-[#045F54] to-[#0D9488] text-white px-6 py-2 rounded-full text-sm font-semibold hover:opacity-90 transition shadow-md inline-block"
              >
                {{ service.buttonText || $t('services.getStarted') }}
              </router-link>
              <router-link
                :to="'/services/' + service.id"
                :class="service.route ? 'text-xs text-gray-300 hover:text-white underline underline-offset-4 transition' : 'bg-gradient-to-r from-[#045F54] to-[#0D9488] text-white px-8 py-2 rounded-full text-sm font-semibold hover:opacity-90 transition shadow-md inline-block'"
              >
                {{ service.route ? $t('services.viewDetails') : (service.buttonText || $t('services.seeDetail')) }}
              </router-link>
            </div>
            
          </div>
        </div>
      </div>
    </main>

    <!-- 3. Footer -->
    <footer class="mt-auto w-full bg-gradient-to-r from-[#045F54] via-[#0D9488] to-[#059669] text-white pt-12 pb-6 shadow-inner">
      <div class="max-w-6xl mx-auto px-6 grid md:grid-cols-4 gap-8 pb-8 border-b border-white/20 text-sm">
        <div>
          <!-- โลโก้ Footer -->
          <div class="flex items-center gap-1 mb-3">
            <div class="w-10 h-10 flex items-center justify-center">
              <img src="/phuenjaizone-logo.jpg" :alt="$t('common.logoAlt')" class="w-full h-full object-contain rounded-full" />
            </div>
            <span class="font-bold text-lg">{{ $t('common.brand') }}</span>
          </div>
          <p class="text-xs text-[#D1FAE5] leading-relaxed">{{ $t('common.footerDesc') }}</p>
        </div>
        <div>
          <h4 class="font-bold mb-3">{{ $t('services.title') }}</h4>
          <ul class="space-y-2 text-xs text-[#D1FAE5]">
            <li><router-link to="/services" class="hover:underline">{{ $t('common.footerService1') }}</router-link></li>
            <li><router-link to="/services" class="hover:underline">{{ $t('common.footerService2') }}</router-link></li>
            <li><router-link to="/blog" class="hover:underline">{{ $t('common.footerService3') }}</router-link></li>
          </ul>
        </div>
        <div>
          <h4 class="font-bold mb-3">{{ $t('common.footerContact') }}</h4>
          <ul class="space-y-2 text-xs text-[#D1FAE5]">
            <li class="flex items-center gap-2"><Phone :size="16" :stroke-width="2" class="shrink-0" aria-hidden="true" /> 02-XXX-XXXX</li>
            <li class="flex items-center gap-2"><Mail :size="16" :stroke-width="2" class="shrink-0" aria-hidden="true" /> PhuenJaiZone@Domain.com</li>
          </ul>
        </div>
        <div>
          <router-link to="/admin" class="font-bold mb-3 block hover:underline">{{ $t('common.footerHotline') }}</router-link>
          <p class="text-xs text-[#D1FAE5]">{{ $t('common.hotlineText') }}</p>
        </div>
      </div>
      <div class="text-center text-xs text-[#A7F3D0] pt-6">
        {{ $t('common.copyright') }}
      </div>
    </footer>

    <!-- Popup ถามก่อนเริ่มแบบประเมิน: เล่นมินิเกมก่อนหรือไม่ (เหมือนหน้าหลัก) -->
    <div
      v-if="showGamePopup"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
    >
      <div class="relative bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 sm:p-7 text-center border-t-4 border-[#0D9488] modal-surface">
        <button
          type="button"
          @click="showGamePopup = false"
          class="absolute top-3 right-3 w-8 h-8 rounded-full bg-slate-100 text-slate-400 hover:text-slate-700 hover:bg-slate-200 flex items-center justify-center cursor-pointer transition active:scale-95"
          :title="$t('assessmentHelp.close')"
          :aria-label="$t('assessmentHelp.close')"
        >
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <Gamepad2 :size="24" :stroke-width="2" class="mx-auto mb-4 text-[#0D9488]" aria-hidden="true" />

        <h3 class="text-lg sm:text-xl font-extrabold text-[#1E293B] mb-2">
          {{ $t('home.gamePopup.title') }}
        </h3>
        <p class="text-xs sm:text-sm text-slate-600 leading-relaxed mb-6">
          {{ $t('home.gamePopup.description') }}
        </p>

        <div class="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            @click="skipGameAndAssess"
            class="flex-1 px-4 py-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors"
          >
            {{ $t('home.gamePopup.skipBtn') }}
          </button>
          <button
            type="button"
            @click="playGameBeforeAssessment"
            class="flex-1 px-4 py-3 rounded-xl bg-gradient-to-r from-[#045F54] to-[#0D9488] hover:from-[#0D9488] hover:to-[#059669] text-white text-sm font-semibold shadow-md transition-all"
          >
            {{ $t('home.gamePopup.playBtn') }}
          </button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { Phone, Mail, Gamepad2 } from '@lucide/vue'
import { inject, computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import ProfileMenu from '../components/ProfileMenu.vue'
import AdminNavLink from '../components/AdminNavLink.vue'
import LanguageSwitcher from '../components/LanguageSwitcher.vue'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '../stores/authStore'

const { t } = useI18n()
const router = useRouter()
const authStore = useAuthStore()

// ดึง State ควบคุมโหมดตาบอดสีที่ Provide มาจาก Component หลัก (App.vue)
const isDarkMode = inject('isDarkMode')

// ปุ่ม "เริ่มประเมิน": เปิด Popup ถามก่อนว่าจะเล่นมินิเกมก่อนทำแบบประเมินหรือไม่ (เหมือนหน้าหลัก)
const showGamePopup = ref(false)
const startAssessment = () => {
  showGamePopup.value = true
}

// นำทางไปปลายทาง ถ้ายังไม่ล็อกอิน ให้ไปหน้า Login ก่อน (พร้อม redirect กลับมาปลายทางเดิม)
const navigateWithAuth = (path) => {
  if (authStore.isAuthenticated || localStorage.getItem('token')) {
    router.push(path)
  } else {
    router.push({ path: '/login', query: { redirect: path } })
  }
}

// เลือก "เล่นเกมก่อน": ไปหน้ามินิเกม พร้อมบอกว่าเล่นจบแล้วให้พาไปหน้าแบบประเมินต่ออัตโนมัติ
const playGameBeforeAssessment = () => {
  showGamePopup.value = false
  navigateWithAuth('/activity-tracker?next=assessment')
}

// เลือก "ข้าม": ไปหน้าแบบประเมินตามปกติ
const skipGameAndAssess = () => {
  showGamePopup.value = false
  navigateWithAuth('/assessment')
}

// ข้อมูลสำหรับวนลูปสร้างการ์ด (ช่วยให้โค้ดส่วน Template สะอาดขึ้น)
const servicesList = computed(() => ([
  {
    id: 'daily-checkin',
    title: t('services.cards.dailyCheckin.title'),
    description: t('services.cards.dailyCheckin.description'),
    route: '/daily-checkin',
    buttonText: t('services.cards.dailyCheckin.button')
  },
  {
    id: 'assessment',
    title: t('services.cards.assessment.title'),
    description: t('services.cards.assessment.description'),
    route: '/assessment',
    buttonText: t('services.cards.assessment.button')
  },
  {
    id: 'listening-space',
    title: t('services.cards.listeningSpace.title'),
    description: t('services.cards.listeningSpace.description'),
    route: '/chat', // นำทางไปหน้าแชท (ตามไฟล์ ChatView.vue ในโฟลเดอร์)
    buttonText: t('services.getStarted') // เปลี่ยนคำบนปุ่มเฉพาะการ์ดนี้
  },
  {
    id: 'relaxation',
    title: t('services.cards.relaxation.title'),
    description: t('services.cards.relaxation.description'),
    route: '/activity-tracker',
    buttonText: t('services.cards.relaxation.button')
  }
]))
</script>