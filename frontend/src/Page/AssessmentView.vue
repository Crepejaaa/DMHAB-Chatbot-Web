<template>
  <div :class="['assessment-page min-h-screen flex flex-col bg-[#FAF9F5] font-sans text-[#1E293B] transition-all duration-200', isDarkMode ? 'dark-mode-page' : '']">

    <!-- 1. Navbar -->
    <nav class="bg-[#0D9488] text-white border-b border-white/20 px-6 py-3 flex justify-between items-center sticky top-0 z-[100]">
      <div class="flex items-center gap-2 sm:gap-3">
        <router-link to="/" class="hover:bg-white/20 p-2 rounded-lg transition text-white shrink-0 cursor-pointer flex items-center justify-center" :title="$t('common.backHome')" :aria-label="$t('common.backHome')">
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
      <!-- Page Title Header -->
      <div class="container mx-auto px-6 lg:px-10 relative z-10">
        <div>
          <div>
            <div class="flex flex-wrap items-center gap-3 mb-2">
              <h1 class="text-3xl md:text-4xl font-bold text-white tracking-tight">
                {{ $t('assessment.title') }}
              </h1>
              <!-- Main Assessment Guide / Help Icon -->
              <AssessmentHelpTooltip
                :title="$t('assessment.guideTitle')"
                variant="banner"
                iconType="question"
                :badgeText="$t('assessmentHelp.defaultTitle')"
              >
                <div class="space-y-3 text-sm text-[#1E293B]">

                  <!-- Steps of Assessment -->
                  <div class="bg-slate-50 p-3.5 rounded-2xl border border-gray-200 space-y-2 text-sm">
                    <div class="font-bold text-[#1E293B] text-sm flex items-center gap-1.5">
                       {{ $t('assessment.stepsTitle') }}
                    </div>
                    <ol class="space-y-1.5 pl-1 leading-relaxed">
                      <li v-html="$t('assessment.step1')"></li>
                      <li v-html="$t('assessment.step2')"></li>
                      <li class="text-amber-800 font-semibold bg-amber-50/80 p-1.5 rounded-lg border border-amber-200/60" v-html="$t('assessment.step3')"></li>
                      <li v-html="$t('assessment.step4')"></li>
                    </ol>
                  </div>

                  <div class="flex items-center justify-between text-sm text-[#64748B] pt-2 border-t border-gray-200">
                    <span>{{ $t('assessment.hotline') }}</span>
                    <a href="tel:1323" class="font-bold text-[#0D9488] hover:underline flex items-center gap-1">
                      <Phone :size="16" :stroke-width="2" aria-hidden="true" />
                      <span>1323</span>
                    </a>
                  </div>
                </div>
              </AssessmentHelpTooltip>
            </div>
            <p class="text-sm text-white max-w-2xl leading-relaxed" v-html="$t('assessment.heroDesc')"></p>
          </div>
        </div>
      </div>
    </header>

    <!-- 2. Main Content Container -->
    <main class="flex-1 w-full max-w-4xl mx-auto px-6 pt-10 space-y-10 pb-16">

      <!-- ===== DASS-21 ===== -->
      <section class="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div class="px-8 pt-8 pb-4">
          <h2 class="text-lg font-bold text-[#1E293B] mb-2">{{ $t('assessment.dassHeading') }}</h2>
          <p class="text-sm text-[#64748B] leading-relaxed">{{ $t('assessment.dassInstruction') }}</p>
        </div>

        <!-- มือถือ (< 768px): ทีละข้อ ตัวเลือกเรียงลงมา -->
        <ol class="md:hidden px-5 pb-6">
          <li v-for="(q, idx) in dassQuestions" :key="q.id" class="py-5 border-t border-gray-200 first:border-t-0">
            <p :id="`${q.id}-label`" class="text-base font-semibold text-[#1E293B] leading-relaxed mb-3">{{ idx + 1 }}. {{ q.text }}</p>
            <div role="radiogroup" :aria-labelledby="`${q.id}-label`" class="space-y-2">
              <button
                v-for="opt in dassOptions"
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
          <table class="w-full text-sm border-collapse min-w-[640px]">
            <thead>
              <tr class="bg-[#0D9488]/15">
                <th class="text-left py-3 px-4 font-semibold text-[#1E293B] border border-gray-200 rounded-tl-lg">{{ $t('assessment.question') }}</th>
                <th
                  v-for="opt in dassOptions"
                  :key="opt.value"
                  class="py-3 px-2 font-semibold text-[#1E293B] border border-gray-200 text-center text-sm w-24 leading-snug"
                >{{ opt.label }}</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(q, idx) in dassQuestions"
                :key="q.id"
                :class="idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'"
              >
                <td class="py-4 px-4 border border-gray-200 text-[#1E293B] leading-relaxed">{{ idx + 1 }}. {{ q.text }}</td>
                <td
                  v-for="opt in dassOptions"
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

      <p class="text-sm text-[#64748B] text-center leading-relaxed px-4">{{ $t('assessment.dassDisclaimer') }}</p>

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
          @click="submitAssessment"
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
import { Phone, Mail } from '@lucide/vue'
import { ref, inject, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import axios from '../api/axios'
import { useAssessmentStore } from '../stores/assessmentStore'
import ProfileMenu from '../components/ProfileMenu.vue'
import AdminNavLink from '../components/AdminNavLink.vue'
import LanguageSwitcher from '../components/LanguageSwitcher.vue'
import AssessmentHelpTooltip from '../components/AssessmentHelpTooltip.vue'

const { t } = useI18n()
const isDarkMode = inject('isDarkMode')
const router = useRouter()
const assessmentStore = useAssessmentStore()
const isSaving = ref(false)
const saveError = ref('')

// ===== DASS-21 =====
// ตัวเลือกคำตอบ (ค่า 0-3 ใช้คำนวณภายในเท่านั้น ไม่แสดงตัวเลขให้ผู้ใช้เห็น)
const dassOptions = computed(() => [
  { value: 0, label: t('assessment.dassOpt.0') },
  { value: 1, label: t('assessment.dassOpt.1') },
  { value: 2, label: t('assessment.dassOpt.2') },
  { value: 3, label: t('assessment.dassOpt.3') },
])

// ข้อคำถาม 21 ข้อ เรียงตามแบบประเมินจริง
const dassQuestions = computed(() =>
  Array.from({ length: 21 }, (_, i) => ({ id: i + 1, text: t(`assessment.dass.${i + 1}`) }))
)

// การจัดกลุ่มข้อตามด้าน (ใช้คำนวณภายใน ไม่แสดงในหน้าแบบประเมิน)
const DIMENSION_ITEMS = {
  depression: [3, 5, 10, 13, 16, 17, 21],
  anxiety: [2, 4, 7, 9, 15, 19, 20],
  stress: [1, 6, 8, 11, 12, 14, 18],
}

// เกณฑ์ความรุนแรงตามคะแนนดิบ (ไม่คูณ 2) -> ดัชนี 0=ปกติ 1=เล็กน้อย 2=ปานกลาง 3=รุนแรง 4=รุนแรงมาก
// ค่าในอาร์เรย์คือคะแนนต่ำสุดของระดับ 1, 2, 3, 4 ตามลำดับ
const DIMENSION_CUTOFFS = {
  depression: [5, 7, 11, 14],
  anxiety: [4, 6, 8, 10],
  stress: [8, 10, 13, 17],
}

const severityIndex = (dimension, score) =>
  DIMENSION_CUTOFFS[dimension].filter((min) => score >= min).length

const answers = ref({})

// ===== Validation & Progress =====
const totalQuestionsCount = computed(() => dassQuestions.value.length)
const totalAnsweredCount = computed(() => Object.keys(answers.value).length)
const isFormValid = computed(() => dassQuestions.value.every((q) => answers.value[q.id] !== undefined))

// ===== Submit =====
const submitAssessment = async () => {
  if (isSaving.value || !isFormValid.value) return

  // คำนวณแยกทีละด้าน (DASS-21 ไม่รวมคะแนนทั้ง 3 ด้านเป็นคะแนนรวม)
  const dimensions = {}
  Object.keys(DIMENSION_ITEMS).forEach((key) => {
    const score = DIMENSION_ITEMS[key].reduce((sum, id) => sum + answers.value[id], 0)
    dimensions[key] = { score, severity: severityIndex(key, score) }
  })

  const maxSeverity = Math.max(...Object.values(dimensions).map((d) => d.severity))
  let level = 'NORMAL'
  if (maxSeverity >= 3) level = 'SEVERE'
  else if (maxSeverity === 2) level = 'MODERATE'

  assessmentStore.setFullResult({
    source: 'DASS21',
    level,
    answers: { ...answers.value },
    dimensions,
  })

  const levelName = (key) => t(`assessmentResult.severity.${dimensions[key].severity}`)
  const interpretation =
    `DASS-21 | ${t('assessmentResult.dim.depression')}: ${levelName('depression')} | ` +
    `${t('assessmentResult.dim.anxiety')}: ${levelName('anxiety')} | ` +
    `${t('assessmentResult.dim.stress')}: ${levelName('stress')}`

  isSaving.value = true
  saveError.value = ''
  try {
    await axios.post('/api/assessment/save', {
      assessmentType: 'DASS21',
      answers: { ...answers.value },
      // ไม่รวมคะแนน 3 ด้าน: เก็บค่าคะแนนดิบสูงสุดของด้านใดด้านหนึ่ง (0-21) เพื่อให้เข้ากับตารางเดิม
      totalScore: Math.max(...Object.values(dimensions).map((d) => d.score)),
      interpretation,
    })
    await router.push('/assessment-result')
  } catch (err) {
    console.error('Could not save test result to the backend:', err)
    saveError.value = err.response?.data?.error || t('assessment.saveError')
  } finally {
    isSaving.value = false
  }
}
</script>
