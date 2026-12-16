<template>
  <div :class="['assessment-page min-h-screen flex flex-col bg-[#FAF9F5] font-sans text-[#1E293B] transition-all duration-200', isDarkMode ? 'dark-mode-page' : '']">

    <!-- 1. Navbar -->
    <nav class="bg-[#0D9488] text-white border-b border-white/20 px-6 py-3 flex justify-between items-center sticky top-0 z-[100]">
      <div class="flex items-center gap-2 sm:gap-3">
        <router-link to="/assessment-result" class="hover:bg-white/20 p-2 rounded-lg transition text-white shrink-0 cursor-pointer flex items-center justify-center" :title="$t('common.back')" :aria-label="$t('common.back')">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 md:h-6 md:w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </router-link>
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

    <!-- 2. Green Banner Header -->
    <header class="bg-[#0D9488] text-white py-10 px-6 lg:px-12">
      <div class="container mx-auto px-6 lg:px-10 relative z-10">
        <div>
          <div>
            <h1 class="text-2xl md:text-4xl font-bold text-white tracking-tight mb-2">
              {{ $t('assessment.phqa.title') }}
            </h1>
            <p class="text-sm text-white max-w-2xl leading-relaxed">
              {{ $t('assessment.phqa.heroDesc') }}
            </p>
          </div>
        </div>
      </div>
    </header>

    <!-- 3. Main Content Container -->
    <main class="flex-1 w-full max-w-4xl mx-auto px-6 pt-10 space-y-8 pb-16">

      <!-- ===== PHQ-A 9 ข้อหลัก ===== -->
      <section class="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div class="px-8 pt-8 pb-4">
          <h2 class="text-lg font-bold text-[#1E293B] mb-2">{{ $t('assessment.phqa.heading') }}</h2>
          <p class="text-sm text-[#64748B] leading-relaxed">{{ $t('assessment.phqa.instruction') }}</p>
        </div>

        <!-- มือถือ (< 768px): ทีละข้อ ตัวเลือกเรียงลงมา -->
        <ol class="md:hidden px-5 pb-6">
          <li v-for="(q, idx) in phqaQuestions" :key="q.id" class="py-5 border-t border-gray-200 first:border-t-0">
            <p :id="`${q.id}-label`" class="text-base font-semibold text-[#1E293B] leading-relaxed mb-3">{{ idx + 1 }}. {{ q.text }}</p>
            <div role="radiogroup" :aria-labelledby="`${q.id}-label`" class="space-y-2">
              <button
                v-for="opt in phqaOptions"
                :key="opt.value"
                type="button"
                role="radio"
                :aria-checked="answers[q.id] === opt.value"
                @click="answers[q.id] = opt.value"
                :class="[
                  'w-full min-h-[44px] flex items-center gap-3 px-3 py-2 rounded-lg border text-left text-sm leading-relaxed text-[#1E293B]',
                  answers[q.id] === opt.value ? 'border-[#0D9488] bg-[#0D9488]/15 font-semibold' : 'border-gray-200 bg-white'
                ]"
              >
                <span
                  aria-hidden="true"
                  :class="[
                    'w-5 h-5 shrink-0 rounded-full border-2',
                    answers[q.id] === opt.value ? 'border-[#0D9488] bg-[#0D9488]' : 'border-slate-300'
                  ]"
                ></span>
                <span>{{ opt.label }}</span>
              </button>
            </div>
          </li>
        </ol>

        <!-- จอ 768px ขึ้นไป: ตารางเดิม -->
        <div class="hidden md:block overflow-x-auto px-4 sm:px-8 pb-8">
          <table class="w-full text-sm border-collapse min-w-[600px]">
            <thead>
              <tr class="bg-[#0D9488]/15">
                <th class="text-left py-3 px-4 font-semibold text-[#1E293B] border border-gray-200 rounded-tl-lg">{{ $t('assessment.question') }}</th>
                <th
                  v-for="opt in phqaOptions"
                  :key="opt.value"
                  class="py-3 px-2 font-semibold text-[#1E293B] border border-gray-200 text-center text-sm w-28 leading-snug"
                >{{ opt.label }}</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(q, idx) in phqaQuestions"
                :key="q.id"
                :class="idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'"
              >
                <td class="py-4 px-4 border border-gray-200 text-[#1E293B] leading-relaxed">{{ idx + 1 }}. {{ q.text }}</td>
                <td
                  v-for="opt in phqaOptions"
                  :key="opt.value"
                  class="py-4 border border-gray-200 text-center"
                >
                  <button
                    type="button"
                    role="radio"
                    :aria-checked="answers[q.id] === opt.value"
                    :aria-label="opt.label"
                    @click="answers[q.id] = opt.value"
                    :class="[
                      'w-7 h-7 rounded-full border-2 transition-all flex items-center justify-center mx-auto cursor-pointer',
                      answers[q.id] === opt.value
                        ? 'border-[#0D9488] bg-[#0D9488] ring-2 ring-[#0D9488]/30'
                        : 'border-slate-300 bg-white hover:border-[#0D9488]/60'
                    ]"
                  >
                    <svg v-if="answers[q.id] === opt.value" class="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- ===== คำถามเพิ่มเติม 2 ข้อ (ใช่ / ไม่ใช่ — ไม่นับรวมในคะแนน 0-27) ===== -->
      <section class="bg-white rounded-2xl border border-gray-200 overflow-hidden p-5 sm:p-8 space-y-5">
        <div>
          <h2 class="text-base sm:text-lg font-bold text-[#1E293B] mb-1">{{ $t('assessment.phqa.extraHeading') }}</h2>
          <p class="text-sm text-[#64748B] leading-relaxed">{{ $t('assessment.phqa.extraNote') }}</p>
        </div>

        <div class="space-y-4">
          <div
            v-for="eq in extraQuestions"
            :key="eq.id"
            class="rounded-2xl border border-gray-200 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
          >
            <p class="text-sm text-[#1E293B] leading-relaxed flex-1">
              {{ eq.text }}
            </p>
            <div class="flex items-center gap-2.5 shrink-0" role="radiogroup" :aria-label="eq.text">
              <button
                type="button"
                role="radio"
                :aria-checked="extraAnswers[eq.id] === true"
                @click="extraAnswers[eq.id] = true"
                :class="[
                  'px-4 py-2 rounded-lg border-2 text-base font-semibold transition-all cursor-pointer min-w-[76px]',
                  extraAnswers[eq.id] === true
                    ? 'border-[#0D9488] bg-[#0D9488] text-white'
                    : 'border-slate-300 bg-white text-[#1E293B] hover:border-[#0D9488]/60'
                ]"
              >
                {{ $t('assessment.phqa.yes') }}
              </button>
              <button
                type="button"
                role="radio"
                :aria-checked="extraAnswers[eq.id] === false"
                @click="extraAnswers[eq.id] = false"
                :class="[
                  'px-4 py-2 rounded-lg border-2 text-base font-semibold transition-all cursor-pointer min-w-[76px]',
                  extraAnswers[eq.id] === false
                    ? 'border-[#0D9488] bg-[#0D9488] text-white'
                    : 'border-slate-300 bg-white text-[#1E293B] hover:border-[#0D9488]/60'
                ]"
              >
                {{ $t('assessment.phqa.no') }}
              </button>
            </div>
          </div>
        </div>
      </section>

      <div class="space-y-2 text-center px-4">
        <p class="text-sm text-[#64748B] leading-relaxed">{{ $t('assessment.phqa.disclaimer') }}</p>
        <p class="text-xs text-[#64748B] leading-relaxed">
          {{ $t('assessment.phqa.citationPrefix') }}
          <a
            :href="$t('assessment.phqa.citationUrl')"
            target="_blank"
            rel="noopener"
            class="underline text-[#0D9488] ml-1"
          >
            {{ $t('assessment.phqa.citationLinkText') }} <ExternalLink :size="16" :stroke-width="2" class="inline-block align-[-3px]" aria-hidden="true" />
          </a>
        </p>
      </div>

      <!-- ===== Submit Button & Completion Status ===== -->
      <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-5 bg-white rounded-2xl border border-gray-200">
        <div class="text-sm">
          <div v-if="!isFormValid" class="flex items-center gap-2.5 text-amber-800 bg-amber-50/80 px-4 py-2.5 rounded-lg border border-amber-200">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 shrink-0 text-amber-600" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
            </svg>
            <div v-html="$t('assessment.incomplete', { done: totalAnsweredCount, total: totalQuestionsCount })"></div>
          </div>
          <div v-else class="flex items-center gap-2.5 text-emerald-800 bg-emerald-50/90 px-4 py-2.5 rounded-lg border border-emerald-200">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 shrink-0 text-emerald-600" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
            </svg>
            <div v-html="$t('assessment.complete', { total: totalQuestionsCount })"></div>
          </div>
        </div>

        <button
          @click="submitPhqA"
          :disabled="!isFormValid"
          class="w-full sm:w-auto px-10 py-3.5 bg-[#0D9488] text-white rounded-lg font-bold text-base transition-all disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap text-center hover:bg-[#0D9488]/90"
        >
          {{ isSaving ? $t('assessment.saving') : $t('assessment.submit') }}
        </button>
        <p v-if="saveError" role="alert" class="mt-3 text-sm text-rose-600">
          {{ saveError }}
        </p>
      </div>
    </main>

    <!-- Footer -->
    <footer class="mt-auto w-full bg-[#0D9488] text-white pt-12 pb-6">
      <div class="max-w-6xl mx-auto px-6 grid md:grid-cols-4 gap-8 pb-8 border-b border-white/20 text-sm">
        <div>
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
            <li><router-link to="/daily-checkin" class="hover:underline">{{ $t('common.footerCheckin') }}</router-link></li>
            <li><router-link to="/activity-tracker" class="hover:underline">{{ $t('common.footerActivity') }}</router-link></li>
            <li><router-link to="/blog" class="hover:underline">{{ $t('common.footerBlog') }}</router-link></li>
          </ul>
        </div>
        <div>
          <h4 class="font-bold mb-3">{{ $t('common.footerContact') }}</h4>
          <ul class="space-y-2 text-sm text-white">
            <li class="flex items-center gap-2"><Phone :size="16" :stroke-width="2" class="shrink-0" aria-hidden="true" /> 02-XXX-XXXX</li>
            <li class="flex items-center gap-2"><Mail :size="16" :stroke-width="2" class="shrink-0" aria-hidden="true" /> PhuenJaiZone@Domain.com</li>
          </ul>
        </div>
        <div>
          <router-link to="/admin" class="font-bold mb-3 block hover:underline">{{ $t('common.footerHotline') }}</router-link>
          <p class="text-sm text-white">{{ $t('common.hotlineText') }}</p>
        </div>
      </div>
      <div class="text-center text-sm text-white pt-6">
        {{ $t('common.copyright') }}
      </div>
    </footer>

  </div>
</template>

<script setup>
import { Phone, Mail, ExternalLink } from '@lucide/vue'
import { ref, inject, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import axios from '../api/axios'
import { useAssessmentStore } from '../stores/assessmentStore'
import ProfileMenu from '../components/ProfileMenu.vue'
import AdminNavLink from '../components/AdminNavLink.vue'
import LanguageSwitcher from '../components/LanguageSwitcher.vue'

const { t } = useI18n()
const isDarkMode = inject('isDarkMode', ref(false))
const router = useRouter()
const assessmentStore = useAssessmentStore()
const isSaving = ref(false)
const saveError = ref('')

// ตัวเลือก PHQ-A (ค่า 0-3 ใช้คำนวณภายในเท่านั้น ไม่แสดงตัวเลขให้ผู้ใช้เห็น)
const phqaOptions = computed(() => [
  { value: 0, label: t('assessment.phqa.opt.0') },
  { value: 1, label: t('assessment.phqa.opt.1') },
  { value: 2, label: t('assessment.phqa.opt.2') },
  { value: 3, label: t('assessment.phqa.opt.3') },
])

const phqaQuestions = computed(() =>
  Array.from({ length: 9 }, (_, i) => ({ id: i + 1, text: t(`assessment.phqa.q.${i + 1}`) }))
)

const extraQuestions = computed(() => [
  { id: 1, text: t('assessment.phqa.extraQ.1') },
  { id: 2, text: t('assessment.phqa.extraQ.2') },
])

const answers = ref({})
const extraAnswers = ref({})

const totalQuestionsCount = computed(() => phqaQuestions.value.length + extraQuestions.value.length)
const totalAnsweredCount = computed(
  () => Object.keys(answers.value).length + Object.keys(extraAnswers.value).length
)
const isFormValid = computed(
  () =>
    phqaQuestions.value.every((q) => answers.value[q.id] !== undefined) &&
    extraQuestions.value.every((eq) => typeof extraAnswers.value[eq.id] === 'boolean')
)

// เกณฑ์ PHQ-A (9 ข้อ, 0-27): 0-4 ไม่มี (0) | 5-9 เล็กน้อย (1) | 10-14 ปานกลาง (2) | 15-19 มาก (3) | 20-27 รุนแรง (4)
const getPhqaSeverity = (score) => {
  if (score >= 20) return 4
  if (score >= 15) return 3
  if (score >= 10) return 2
  if (score >= 5) return 1
  return 0
}

const submitPhqA = async () => {
  if (isSaving.value || !isFormValid.value) return

  // คำถามเพิ่ม 2 ข้อไม่นับรวมในคะแนน 0-27
  const score = phqaQuestions.value.reduce((sum, q) => sum + answers.value[q.id], 0)
  const severity = getPhqaSeverity(score)
  const suicideRisk =
    (answers.value[9] ?? 0) > 0 ||
    extraAnswers.value[1] === true ||
    extraAnswers.value[2] === true

  let level = 'NORMAL'
  if (suicideRisk || severity >= 3) level = 'SEVERE'
  else if (severity >= 1) level = 'MODERATE'

  assessmentStore.setFullResult({
    source: 'PHQA',
    level,
    phqa: {
      score,
      severity,
      suicideRisk,
      answers: { ...answers.value },
      extraAnswers: { ...extraAnswers.value },
    },
  })

  const interpretation = `PHQ-A | ${t(`assessmentResult.phqaLevel.${severity}`)}${suicideRisk ? ' (พบความเสี่ยงทำร้ายตนเอง)' : ''}`

  isSaving.value = true
  saveError.value = ''
  try {
    await axios.post('/api/assessment/save', {
      assessmentType: 'PHQA',
      answers: { ...answers.value },
      extraAnswers: { ...extraAnswers.value },
      totalScore: score,
      interpretation,
    })
    await router.push('/assessment-result')
  } catch (err) {
    console.error('Could not save PHQ-A result to the backend:', err)
    // หากผู้ใช้ยังไม่ล็อกอิน (401/403) ยังสามารถดูผลคัดกรองในหน้าผลลัพธ์ได้
    if (err.response?.status === 401 || err.response?.status === 403) {
      await router.push('/assessment-result')
      return
    }
    saveError.value = err.response?.data?.error || t('assessment.saveError')
  } finally {
    isSaving.value = false
  }
}
</script>
