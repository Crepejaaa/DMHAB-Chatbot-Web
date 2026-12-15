<template>
  <div :class="['min-h-screen bg-[#FAF9F5] font-sans text-[#1E293B] transition-all duration-500 overflow-x-hidden', isDarkMode ? 'dark-mode-page' : '']">

    <!-- 1. Navbar -->
    <nav class="bg-gradient-to-r from-[#045F54] via-[#0D9488] to-[#059669] text-white px-6 py-3 flex justify-between items-center shadow-md sticky top-0 z-[100]">
      <div class="flex items-center gap-2">
        
        <!-- โลโก้ Navbar -->
        <div class="w-12 h-12 flex items-center justify-center">
          <img src="/phuenjaizone-logo.jpg" :alt="$t('common.logoAlt')" class="w-full h-full object-contain rounded-full" />
        </div>
        <span class="text-xl font-bold tracking-wide">{{ $t('common.brand') }}</span>
      </div>
      
      <div class="hidden md:flex gap-8 items-center text-sm font-medium">
        <router-link to="/" exact class="hover:text-[#D1FAE5] transition" active-class="text-white font-bold underline decoration-2 underline-offset-4">{{ $t('nav.home') }}</router-link>
        <router-link to="/about" class="hover:text-[#D1FAE5] transition" active-class="text-white font-bold underline decoration-2 underline-offset-4">{{ $t('nav.about') }}</router-link>
        <router-link to="/services" class="hover:text-[#D1FAE5] transition" active-class="text-white font-bold underline decoration-2 underline-offset-4">{{ $t('nav.services') }}</router-link>
        <router-link to="/blog" class="hover:text-[#D1FAE5] transition" active-class="text-white font-bold underline decoration-2 underline-offset-4">{{ $t('nav.blog') }}</router-link>

        <router-link v-if="isAdmin" to="/admin" class="hover:text-[#D1FAE5] transition" active-class="text-white font-bold underline decoration-2 underline-offset-4">{{ $t('nav.admin') }}</router-link>
      </div>

      
      
      <div class="flex gap-3 items-center text-sm">
        <!-- ปุ่มสลับภาษา TH | EN -->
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

    <!-- 2. Hero Section -->
    <section class="max-w-6xl mx-auto px-6 py-16 grid md:grid-cols-2 gap-8 items-center">
      <div class="scroll-anim opacity-0 translate-y-10 transition-all duration-1000 ease-out">
        <h1 class="text-4xl font-extrabold text-[#1E293B] leading-tight mb-4">
          {{ $t('home.heroTitle1') }}<br />{{ $t('home.heroTitle2') }}
        </h1>
        <p class="text-[#64748B] mb-8 text-base">
          {{ $t('home.heroQuote1') }}
          {{ $t('home.heroQuote2') }}
        </p>
        <button @click="startAssessment" class="bg-gradient-to-b from-[#0D9488] to-[#059669] text-white px-8 py-4 text-lg font-semibold rounded-xl shadow-md hover:shadow-lg transform active:scale-95 transition-all inline-flex items-center justify-center">
          {{ $t('home.start') }}
        </button>
      </div>
      <div class="flex justify-center scroll-anim opacity-0 scale-95 transition-all duration-1000 delay-200 ease-out">
        <div class="w-80 h-64 overflow-hidden rounded-2xl bg-white/60 shadow-lg ring-1 ring-[#0D9488]/20">
          <img
            src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=900&q=85"
            :alt="$t('homeExtra.heroImageAlt')"
            class="h-full w-full object-cover"
          />
        </div>
      </div>
    </section>

    <!-- 3. Features Highlight Section -->
    <section class="max-w-6xl mx-auto px-6 py-12 text-center">
      <h2 class="text-xl md:text-2xl font-bold mb-10 text-[#1E293B] scroll-anim opacity-0 translate-y-10 transition-all duration-700 ease-out">
        {{ $t('home.featuresTitle') }}
      </h2>
      
      <div class="grid md:grid-cols-3 gap-6 items-stretch">
        <div class="scroll-anim opacity-0 translate-y-16 transition-all duration-700 delay-100 ease-out h-full">
          <div class="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center justify-center h-full hover:shadow-md transition">
            <Heart :size="24" :stroke-width="2" class="mb-4 text-[#0D9488]" aria-hidden="true" />
            <h3 class="font-bold text-lg mb-2">{{ $t('home.feature1Title') }}</h3>
            <p class="text-xs text-[#64748B]">{{ $t('home.feature1Desc') }}</p>
          </div>
        </div>

        <div class="scroll-anim opacity-0 translate-y-16 transition-all duration-700 delay-300 ease-out h-full">
          <div class="bg-gradient-to-b from-[#0D9488] to-[#059669] text-white p-8 rounded-2xl shadow-lg transform md:-translate-y-2 flex flex-col items-center justify-center h-full">
            <Clock :size="24" :stroke-width="2" class="mb-4" aria-hidden="true" />
            <h3 class="font-bold text-lg mb-2">{{ $t('home.feature2Title') }}</h3>
            <p class="text-xs text-[#D1FAE5]">{{ $t('home.feature2Desc') }}</p>
          </div>
        </div>

        <div class="scroll-anim opacity-0 translate-y-16 transition-all duration-700 delay-500 ease-out h-full">
          <div class="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center justify-center h-full hover:shadow-md transition">
            <ShieldCheck :size="24" :stroke-width="2" class="mb-4 text-[#0D9488]" aria-hidden="true" />
            <h3 class="font-bold text-lg mb-2">{{ $t('home.feature3Title') }}</h3>
            <p class="text-xs text-[#64748B]">{{ $t('home.feature3Desc') }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 4. About Us Section -->
    <section class="max-w-6xl mx-auto px-6 py-16 grid md:grid-cols-2 gap-12 items-center overflow-hidden">
      <div class="flex justify-center scroll-anim opacity-0 -translate-x-16 transition-all duration-1000 ease-out">
        <div class="w-72 h-72 overflow-hidden rounded-2xl bg-white/60 shadow-md ring-1 ring-[#0D9488]/20">
          <img
            src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=800&q=85"
            :alt="$t('homeExtra.aboutImageAlt')"
            class="h-full w-full object-cover"
          />
        </div>
      </div>
      <div class="scroll-anim opacity-0 translate-x-16 transition-all duration-1000 delay-200 ease-out">
        <span class="text-xs font-semibold text-[#0D9488] uppercase tracking-wider">{{ $t('home.aboutLabel') }}</span>
        <h2 class="text-2xl font-bold mt-2 mb-4 leading-snug">
          {{ $t('home.aboutText') }}
        </h2>
        <button class="px-6 py-2 bg-[#0D9488] hover:bg-[#045F54] text-white rounded-full font-medium text-sm transition shadow-sm mt-2">
          {{ $t('home.readMore') }}
        </button>
      </div>
    </section>

    <!-- 5. App Banner Section -->
    <section class="max-w-6xl mx-auto px-6 py-12">
      <div class="bg-white text-[#1E293B] border border-gray-100 rounded-3xl overflow-hidden grid md:grid-cols-2 shadow-xl scroll-anim opacity-0 translate-y-16 transition-all duration-1000 ease-out">
        <div class="p-8 md:p-12 flex items-center justify-center bg-[#FAF9F5]">
          <div class="w-48 h-80 overflow-hidden bg-white rounded-3xl shadow-sm ring-2 ring-[#0D9488]/30 hover:scale-105 transition duration-500">
            <img
              src="https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=700&q=85"
              :alt="$t('homeExtra.bannerImageAlt')"
              class="h-full w-full object-cover"
            />
          </div>
        </div>
        <div class="p-8 md:p-12 flex flex-col justify-center">
          <h2 class="text-2xl font-bold mb-6 leading-relaxed text-[#1E293B]">
            {{ $t('home.bannerTitle') }}
          </h2>
          <div class="space-y-4 text-sm">
            <div class="flex items-center gap-3 bg-[#FAF9F5] p-3 rounded-xl border border-gray-100 transition hover:bg-[#D1FAE5]/30">
              <ClipboardCheck :size="20" :stroke-width="2" class="shrink-0 text-[#0D9488]" aria-hidden="true" />
              <span class="font-medium text-[#1E293B]">{{ $t('homeExtra.professionalAssessment') }}</span>
            </div>
            <div class="flex items-center gap-3 bg-[#FAF9F5] p-3 rounded-xl border border-gray-100 transition hover:bg-[#D1FAE5]/30">
              <Lightbulb :size="20" :stroke-width="2" class="shrink-0 text-[#0D9488]" aria-hidden="true" />
              <span class="font-medium text-[#1E293B]">{{ $t('homeExtra.realTimeGuidance') }}</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 6. Articles Section -->
    <section class="max-w-6xl mx-auto px-6 py-12">
      <div class="flex justify-between items-end mb-8 scroll-anim opacity-0 translate-y-10 transition-all duration-700 ease-out">
        <div>
          <span class="text-xs font-semibold text-[#0D9488] uppercase tracking-wider">{{ $t('home.articlesLabel') }}</span>
          <h2 class="text-2xl font-bold mt-2 text-[#1E293B]">
            {{ $t('home.articlesTitle') }}
          </h2>
        </div>
        <router-link to="/blog" class="hidden md:block text-sm font-medium text-[#0D9488] hover:text-[#045F54] transition">
          {{ $t('home.viewAllArticles') }} &rarr;
        </router-link>
      </div>

      <div v-if="loading && visibleArticles.length === 0" class="grid md:grid-cols-3 gap-6">
        <div v-for="n in 3" :key="n" class="animate-pulse rounded-2xl border border-gray-100 bg-white p-0 overflow-hidden shadow-sm">
          <div class="h-48 bg-[#E5E7EB]"></div>
          <div class="p-6 space-y-3">
            <div class="h-4 w-20 rounded-full bg-[#E5E7EB]"></div>
            <div class="h-5 w-4/5 rounded bg-[#E5E7EB]"></div>
            <div class="h-4 w-full rounded bg-[#E5E7EB]"></div>
            <div class="h-4 w-2/3 rounded bg-[#E5E7EB]"></div>
          </div>
        </div>
      </div>

      <p v-else-if="articlesError" class="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        {{ articlesError }}
      </p>

      <p v-else-if="visibleArticles.length === 0" class="rounded-2xl border border-gray-100 bg-white p-10 text-center text-sm text-[#64748B] shadow-sm">
        {{ $t('homeExtra.articlesEmpty') }}
      </p>

      <div v-else class="grid md:grid-cols-3 gap-6">
        <div
          v-for="(article, idx) in visibleArticles"
          :key="article.id || idx"
          :class="[
            'scroll-anim opacity-0 translate-y-16 transition-all duration-700 ease-out',
            idx === 1 ? 'delay-200' : idx === 2 ? 'delay-400' : ''
          ]"
        >
          <div class="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition-shadow group h-full flex flex-col justify-between">
            <div>
              <div class="h-48 overflow-hidden bg-gray-100 border-b border-gray-100">
                <img
                  :src="article.coverImageUrl || 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1200&q=80'"
                  :alt="article.title"
                  class="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div class="p-6">
                <div class="mb-2 flex items-center justify-between gap-3">
                  <span class="inline-flex rounded-full bg-[#0D9488]/10 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#0D9488]">{{ article.category || $t('homeExtra.defaultCategory') }}</span>
                  <span class="text-[10px] text-[#64748B]">{{ formatDate(article.createdAt) }}</span>
                </div>
                <h3 class="font-bold text-lg mb-2 text-[#1E293B] line-clamp-2">{{ article.title }}</h3>
                <p class="text-sm text-[#64748B] mb-4 line-clamp-2">{{ article.excerpt || article.content?.slice(0, 120) }}</p>
              </div>
            </div>
            <div class="px-6 pb-6 pt-0">
              <div class="mb-3 flex items-center justify-between gap-2 text-[10px] text-[#64748B]">
                <span>{{ $t('homeExtra.source') }}: {{ article.sourceName || 'PhuenJaiZone' }}</span>
                <a v-if="article.sourceUrl" :href="article.sourceUrl" target="_blank" rel="noreferrer" class="text-[#0D9488] hover:underline">{{ $t('homeExtra.viewOriginal') }}</a>
              </div>
              <router-link :to="'/blog/' + (article.slug || article.id)" class="text-[#0D9488] font-medium text-sm hover:underline inline-block">{{ $t('homeExtra.readOn') }} &rarr;</router-link>
            </div>
          </div>
        </div>
      </div>
      
      <div class="mt-8 text-center md:hidden">
        <router-link to="/blog" class="text-sm font-medium text-[#0D9488] hover:text-[#045F54] transition border border-[#0D9488] px-6 py-2 rounded-full inline-block">
          {{ $t('home.viewAllArticles') }}
        </router-link>
      </div>
    </section>

    <!-- 7. Footer -->
    <footer class="bg-gradient-to-r from-[#045F54] via-[#0D9488] to-[#059669] text-white pt-12 pb-6 mt-10 scroll-anim opacity-0 transition-opacity duration-1000 ease-out">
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
          <h4 class="font-bold mb-3">{{ $t('common.footerServices') }}</h4>
          <ul class="space-y-2 text-xs text-[#D1FAE5]">
            <li><a href="#" class="hover:underline">{{ $t('common.footerService1') }}</a></li>
            <li><a href="#" class="hover:underline">{{ $t('common.footerService2') }}</a></li>
            <li><router-link to="/blog" class="hover:underline">{{ $t('common.footerService3') }}</router-link></li>
          </ul>
        </div>
        <div>
          <router-link to="/contact" class="font-bold mb-3 block hover:underline">{{ $t('common.footerContact') }}</router-link>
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

    <!-- 8. Popup ถามก่อนเริ่มแบบประเมิน: เล่นมินิเกมก่อนหรือไม่ -->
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
import { Phone, Mail, Heart, Clock, ShieldCheck, ClipboardCheck, Lightbulb, Gamepad2 } from '@lucide/vue'
import { dateLocale } from '../i18n'
import { inject, onMounted, onUnmounted, ref, computed, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import ProfileMenu from '../components/ProfileMenu.vue'
import LanguageSwitcher from '../components/LanguageSwitcher.vue'
import { useAuthStore } from '../stores/authStore'
import axios from '../api/axios'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const router = useRouter()
const isDarkMode = inject('isDarkMode', false)
const loading = ref(true)
const mobileMenuOpen = ref(false)

const authStore = useAuthStore()
const isAdmin = computed(() => authStore.user?.role === 'ADMIN' || localStorage.getItem('userRole') === 'ADMIN')

// ปุ่มเริ่มต้นใช้งาน: เปิด Popup ถามก่อนว่าจะเล่นมินิเกมก่อนทำแบบประเมินหรือไม่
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

const articles = ref([])
const articlesError = ref('')
const visibleArticles = computed(() => articles.value.slice(0, 3))

const formatDate = (dateValue) => {
  if (!dateValue) return t('homeExtra.noDate')
  const date = new Date(dateValue)
  return new Intl.DateTimeFormat(dateLocale(), {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(date)
}

const goToLogin = () => {
  mobileMenuOpen.value = false
  router.push('/login')
}

const goToRegister = () => {
  mobileMenuOpen.value = false
  router.push('/register')
}

const fetchArticles = async () => {
  try {
    loading.value = true
    articlesError.value = ''
    const { data } = await axios.get('/api/articles')
    articles.value = Array.isArray(data) ? data : []
  } catch (error) {
    console.error('Failed to load articles:', error)
    articles.value = []
    articlesError.value = t('homeExtra.articlesError')
  } finally {
    loading.value = false
    nextTick(() => {
      if (observer) {
        document.querySelectorAll('.scroll-anim').forEach((el) => observer.observe(el))
      }
    })
  }
}

let observer = null

onMounted(() => {
  observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.remove(
          'opacity-0', 
          'translate-y-10', 
          'translate-y-16', 
          '-translate-x-16', 
          'translate-x-16', 
          'scale-95'
        )
        entry.target.classList.add('opacity-100', 'translate-y-0', 'translate-x-0', 'scale-100')
        observer.unobserve(entry.target)
      }
    })
  }, {
    threshold: 0.1 
  })

  const animElements = document.querySelectorAll('.scroll-anim')
  animElements.forEach((el) => observer.observe(el))

  fetchArticles()
})

onUnmounted(() => {
  if (observer) {
    observer.disconnect()
  }
})
</script>