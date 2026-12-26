<template>
  <div class="min-h-screen bg-[#FAF9F5] py-12 px-4 sm:px-6 lg:px-8" :class="{ 'dark-mode-page': isDarkMode }">
    <div class="max-w-3xl mx-auto bg-white border border-gray-200 rounded-2xl overflow-hidden">
      <div class="px-6 py-8 sm:p-10">
        <div class="flex justify-end mb-4">
          <div class="bg-[#0D9488] rounded-lg"><LanguageSwitcher /></div>
        </div>

        <!-- โหลดผลล่าสุดเมื่อเปิดหน้า /assessment-result ตรง ๆ -->
        <div v-if="isLoadingLatest" class="py-16 flex flex-col items-center justify-center gap-3">
          <div class="h-9 w-9 animate-spin rounded-full border-4 border-gray-200 border-t-[#0D9488]"></div>
        </div>

        <!-- กรณีที่ 1: พบความเสี่ยงภาวะซึมเศร้าจาก DASS-21 -> ชวนทำแบบประเมิน PHQ-A โดยไม่แสดงระดับภาวะซึมเศร้า -->
        <template v-else-if="isDepressionRiskInvite">
          <div class="text-center py-4 sm:py-6">
            <div class="mx-auto mb-5 w-20 h-20 rounded-full bg-[#0D9488]/15 border-2 border-gray-200 flex items-center justify-center overflow-hidden">
              <img src="/phuenjaizone-logo.jpg" :alt="$t('common.logoAlt')" class="w-full h-full object-contain" />
            </div>

            <h1 class="text-2xl sm:text-3xl font-bold text-[#1E293B] mb-4 leading-snug">
              {{ $t('assessmentResult.nongMukInviteTitle') }}
            </h1>

            <p class="text-base sm:text-lg text-[#64748B] max-w-xl mx-auto leading-relaxed mb-8">
              {{ $t('assessmentResult.nongMukInviteDesc') }}
            </p>

            <!-- แถบสายด่วน 1323 ค้างบนหน้าชวนเสมอเมื่อ DASS ด้านใดด้านหนึ่งรุนแรง (severity >= 3) -->
            <div
              v-if="hasAnyDassSevere"
              :class="[
                'max-w-xl mx-auto mb-7 rounded-2xl border p-4 text-center space-y-3',
                isDarkMode
                  ? 'bg-rose-950/45 border-rose-700 text-rose-100'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              ]"
            >
              <p class="text-sm font-medium leading-relaxed">
                {{ $t('assessmentResult.detailSevere') }}
              </p>
              <div class="flex flex-col sm:flex-row items-center justify-center gap-2.5">
                <a
                  href="tel:1323"
                  class="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-bold rounded-full shadow-sm text-white bg-rose-600 hover:bg-rose-700 transition-colors duration-200"
                >
                  <Phone :size="20" :stroke-width="2" aria-hidden="true" /> {{ $t('assessmentResult.callDmh') }}
                </a>
                <button
                  type="button"
                  @click="showEmergencyModal = true"
                  :class="[
                    'w-full sm:w-auto inline-flex items-center justify-center px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-full border transition-colors cursor-pointer',
                    isDarkMode
                      ? 'border-rose-500 bg-slate-800 text-rose-200 hover:bg-slate-700'
                      : 'border-rose-300 bg-white text-rose-700 hover:bg-rose-100'
                  ]"
                >
                  {{ $t('assessmentResult.referral.openChannels') }}
                </button>
              </div>
            </div>

            <div class="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                @click="goToPhqA"
                class="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 text-base font-bold rounded-lg text-white bg-[#0D9488] hover:bg-[#0D9488]/90 transition-all duration-200 cursor-pointer"
              >
                {{ $t('assessmentResult.nongMukInviteAccept') }}
              </button>
              <button
                type="button"
                @click="goBack"
                class="w-full sm:w-auto inline-flex items-center justify-center px-7 py-3.5 text-base font-medium rounded-lg border border-gray-300 bg-white text-[#1E293B] hover:bg-gray-50 transition-colors duration-200 cursor-pointer"
              >
                {{ $t('assessmentResult.nongMukInviteLater') }}
              </button>
            </div>
          </div>
        </template>

        <!-- กรณีที่ 2: ผลแบบประเมินเพิ่มเติม PHQ-A -->
        <template v-else-if="isPhqaResult">
          <h1 class="text-3xl font-bold text-[#1E293B] text-center mb-6">{{ $t('assessmentResult.title') }}</h1>

          <div class="text-center mb-8">
            <p class="text-sm font-semibold text-[#64748B] mb-3">{{ $t('assessmentResult.phqaResultTitle') }}</p>

            <div class="inline-block rounded-2xl border px-8 py-5 mb-4" :class="phqaStyle.card">
              <p class="text-2xl sm:text-3xl font-bold" :class="phqaStyle.text">
                {{ $t(`assessmentResult.phqaLevel.${phqaSeverity}`) }}
              </p>
            </div>

            <p class="mt-2 text-base sm:text-lg text-[#1E293B] max-w-xl mx-auto leading-relaxed">
              {{ $t(`assessmentResult.phqaAdvice.${phqaSeverity}`) }}
            </p>

            <div
              v-if="phqaSuicideRisk"
              :class="[
                'mt-5 p-4 rounded-lg border text-sm font-medium max-w-xl mx-auto leading-relaxed',
                isDarkMode
                  ? 'bg-rose-950/45 border-rose-700 text-rose-100'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              ]"
            >
              {{ $t('assessmentResult.phqaSuicideAlert') }}
            </div>

            <p class="text-sm text-[#64748B] mt-5 leading-relaxed">
              {{ $t('assessmentResult.phqaDisclaimer') }}
            </p>
          </div>

          <div class="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 mt-8">
            <template v-if="isSevere">
              <a
                href="tel:1323"
                class="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-base font-semibold rounded-full shadow-sm text-white bg-rose-600 hover:bg-rose-700 transition-colors duration-200"
              >
                <Phone :size="20" :stroke-width="2" aria-hidden="true" /> {{ $t('assessmentResult.callDmh') }}
              </a>
              <button
                type="button"
                @click="showEmergencyModal = true"
                :class="[
                  'w-full sm:w-auto inline-flex items-center justify-center px-5 py-3 text-sm sm:text-base font-semibold rounded-full border transition-colors cursor-pointer',
                  isDarkMode
                    ? 'border-rose-500 bg-slate-800 text-rose-200 hover:bg-slate-700'
                    : 'border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100'
                ]"
              >
                {{ $t('assessmentResult.referral.openChannels') }}
              </button>
            </template>
            <button
              v-else
              @click="openTermsModal"
              class="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-semibold rounded-lg text-white bg-[#0D9488] hover:bg-[#0D9488]/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#0D9488] transition-colors duration-200 cursor-pointer"
            >
              {{ $t('assessmentResult.talkToBot') }}
            </button>
            <button
              type="button"
              @click="goBack"
              class="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-base font-medium rounded-lg border border-gray-300 bg-white text-[#1E293B] hover:bg-gray-50 transition-colors duration-200 cursor-pointer"
            >
              <ArrowLeft :size="20" :stroke-width="2" aria-hidden="true" /> {{ $t('common.backHome') }}
            </button>
          </div>
        </template>

        <!-- กรณีที่ 3: ผล DASS-21 ปกติ (ไม่พบความเสี่ยงภาวะซึมเศร้า) -->
        <template v-else>
          <h1 class="text-3xl font-bold text-[#1E293B] text-center mb-6">{{ $t('assessmentResult.title') }}</h1>

          <div class="text-center mb-8">
            <h2 class="text-lg font-bold text-[#1E293B] mb-4">{{ $t('assessmentResult.dassTitle') }}</h2>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
              <div
                v-for="dim in dimensionCards"
                :key="dim.key"
                class="rounded-2xl border p-4 text-center"
                :class="dim.cardClass"
              >
                <p class="text-sm font-semibold text-[#1E293B] mb-1">{{ dim.label }}</p>
                <p class="text-xl font-bold" :class="dim.textClass">{{ dim.levelLabel }}</p>
              </div>
            </div>
            <p class="text-sm text-[#64748B] mb-6 leading-relaxed">{{ $t('assessmentResult.dassNote') }}</p>
            <h2 class="text-2xl font-semibold text-[#1E293B]">{{ suggestionTitle }}</h2>
            <p class="mt-4 text-lg text-[#64748B]">{{ suggestionDetail }}</p>
          </div>

          <div class="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 mt-8">
            <!-- กรณี DASS ด้านซึมเศร้าปกติ แต่วิตกกังวล/ความเครียดรุนแรง: แสดงช่องทางส่งต่อ และยังคุยแชทได้ (Q3) -->
            <template v-if="isSevere">
              <a
                href="tel:1323"
                class="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-base font-semibold rounded-full shadow-sm text-white bg-rose-600 hover:bg-rose-700 transition-colors duration-200"
              >
                <Phone :size="20" :stroke-width="2" aria-hidden="true" /> {{ $t('assessmentResult.callDmh') }}
              </a>
              <button
                type="button"
                @click="showEmergencyModal = true"
                :class="[
                  'w-full sm:w-auto inline-flex items-center justify-center px-5 py-3 text-sm sm:text-base font-semibold rounded-full border transition-colors cursor-pointer',
                  isDarkMode
                    ? 'border-rose-500 bg-slate-800 text-rose-200 hover:bg-slate-700'
                    : 'border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100'
                ]"
              >
                {{ $t('assessmentResult.referral.openChannels') }}
              </button>
            </template>
            <!-- เปิด Terms Modal ก่อนเข้าแชต (แสดงทั้งระดับปกติ ปานกลาง และกรณี DASS ซึมเศร้าปกติแต่ด้านอื่นรุนแรง) -->
            <button
              @click="openTermsModal"
              class="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-semibold rounded-lg text-white bg-[#0D9488] hover:bg-[#0D9488]/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#0D9488] transition-colors duration-200 cursor-pointer"
            >
              {{ $t('assessmentResult.talkToBot') }}
            </button>
            <button
              type="button"
              @click="goBack"
              class="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-base font-medium rounded-lg border border-gray-300 bg-white text-[#1E293B] hover:bg-gray-50 transition-colors duration-200 cursor-pointer"
            >
              <ArrowLeft :size="20" :stroke-width="2" aria-hidden="true" /> {{ $t('common.backHome') }}
            </button>
          </div>
        </template>
      </div>
    </div>

    <!-- ป๊อปอัปส่งต่อ (1323, 1669, ooca, Alljit) แสดงทั้งหน้าชวนเมื่อ DASS ด้านใดรุนแรง และหน้าผลเมื่ออยู่ในระดับรุนแรง -->
    <ReferralModal :show="showEmergencyModal" @close="closeModal" />

    <!-- Terms & Privacy Consent Modal (ป๊อปอัปข้อตกลงและนโยบายความเป็นส่วนตัว) -->
    <div v-if="showTermsModal" class="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="terms-modal-title" role="dialog" aria-modal="true">
      <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" @click="closeTermsModal"></div>
        <span class="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
        <div class="relative inline-block align-bottom bg-white rounded-2xl px-6 pt-6 pb-6 text-left overflow-hidden shadow-2xl transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div>
            <svg class="mx-auto h-6 w-6 text-[#0D9488]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.033C3.12 6.516 3 7.248 3 8c0 5.525 3.797 10.269 9 11.622 5.203-1.353 9-6.097 9-11.622 0-.752-.12-1.484-.382-2.016z" />
              </svg>
            <div class="mt-3 text-center sm:mt-5">
              <h3 class="text-xl font-bold text-[#1E293B]" id="terms-modal-title">
                {{ $t('assessmentResult.termsTitle') }}
              </h3>

              <!-- ข้อความนโยบายความเป็นส่วนตัวและคำเตือนสำคัญ -->
              <div class="mt-4 text-sm text-[#64748B] bg-gray-50 p-4 rounded-lg text-left border border-gray-200 max-h-48 overflow-y-auto space-y-2">
                <p class="font-semibold text-[#1E293B]">{{ $t('assessmentResult.privacyHeading') }}</p>
                <p>{{ $t('assessmentResult.term1') }}</p>
                <p class="font-bold text-rose-600 bg-rose-50 p-2 rounded border border-rose-200">
                  <TriangleAlert :size="16" :stroke-width="2" class="inline-block align-[-3px] mr-1" aria-hidden="true" />{{ $t('assessmentResult.termImportant') }}
                </p>
                <p>{{ $t('assessmentResult.term2') }}</p>
              </div>

              <!-- Checkbox ยอมรับเงื่อนไข -->
              <div class="mt-5 flex items-center justify-center gap-2">
                <input
                  type="checkbox"
                  id="accept-terms"
                  v-model="isAccepted"
                  class="h-5 w-5 text-[#0D9488] focus:ring-[#0D9488] border-gray-300 rounded cursor-pointer"
                />
                <label for="accept-terms" class="text-sm font-medium text-[#1E293B] cursor-pointer select-none">
                  {{ $t('assessmentResult.accept') }}
                </label>
              </div>
            </div>
          </div>

          <!-- ปุ่มกดดำเนินการ -->
          <div class="mt-6 sm:mt-6 flex flex-col sm:flex-row-reverse gap-3">
            <button
              type="button"
              :disabled="!isAccepted"
              :class="[
                'w-full inline-flex justify-center rounded-lg border px-5 py-2.5 text-base font-semibold transition-all duration-200',
                isAccepted ? 'border-transparent text-white bg-[#0D9488] hover:bg-[#0D9488]/90 focus:ring-2 focus:ring-offset-2 focus:ring-[#0D9488] cursor-pointer' : 'border-gray-200 bg-gray-100 text-[#64748B] cursor-not-allowed'
              ]"
              @click="proceedToChat"
            >
              {{ $t('assessmentResult.enterChat') }}
            </button>
            <button
              type="button"
              class="w-full inline-flex justify-center rounded-lg border border-gray-300 px-5 py-2.5 bg-white text-base font-medium text-[#1E293B] hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#0D9488] cursor-pointer"
              @click="closeTermsModal"
            >
              {{ $t('assessmentResult.cancel') }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { Phone, ArrowLeft, TriangleAlert } from '@lucide/vue'
import { ref, computed, onMounted, inject } from 'vue'
import { useRouter } from 'vue-router'
import axios from '../api/axios'
import { useAssessmentStore } from '../stores/assessmentStore'
import { useI18n } from 'vue-i18n'
import LanguageSwitcher from '../components/LanguageSwitcher.vue'
import ReferralModal from '../components/ReferralModal.vue'

const { t } = useI18n()

const router = useRouter()
const isDarkMode = inject('isDarkMode', ref(false))
const assessmentStore = useAssessmentStore()

const assessmentResult = computed(() => assessmentStore.result)

const showEmergencyModal = ref(false)
const showTermsModal = ref(false)
const isAccepted = ref(false)

const isPhqaResult = computed(() => assessmentResult.value.source === 'PHQA')

// หากผล DASS-21 พบความเสี่ยงภาวะซึมเศร้า (คะแนนดิบด้านซึมเศร้า >= 5 หรือ severity >= 1)
// ให้แสดงหน้าชวนทำ PHQ-A โดยไม่แสดงระดับภาวะซึมเศร้าให้ผู้ใช้เห็น
const isDepressionRiskInvite = computed(() => {
  if (isPhqaResult.value) return false
  const depSeverity = Number(assessmentResult.value.dimensions?.depression?.severity) || 0
  return depSeverity >= 1
})

// ตรวจว่า DASS-21 ด้านใดด้านหนึ่งอยู่ในระดับรุนแรง/รุนแรงมาก (severity >= 3) หรือไม่
const hasAnyDassSevere = computed(() => {
  if (isPhqaResult.value) return false
  const dims = assessmentResult.value.dimensions || {}
  return ['depression', 'anxiety', 'stress'].some(
    (key) => (Number(dims[key]?.severity) || 0) >= 3
  )
})

const SEVERITY_STYLES = {
  light: [
    { card: 'border-green-200 bg-green-50', text: 'text-green-700' },
    { card: 'border-lime-200 bg-lime-50', text: 'text-lime-700' },
    { card: 'border-yellow-200 bg-yellow-50', text: 'text-yellow-700' },
    { card: 'border-orange-200 bg-orange-50', text: 'text-orange-700' },
    { card: 'border-rose-300 bg-rose-50', text: 'text-rose-700' },
  ],
  dark: [
    { card: 'border-green-700/80 bg-green-950/50', text: 'text-green-300' },
    { card: 'border-lime-700/80 bg-lime-950/50', text: 'text-lime-300' },
    { card: 'border-yellow-700/80 bg-yellow-950/50', text: 'text-yellow-300' },
    { card: 'border-orange-700/80 bg-orange-950/50', text: 'text-orange-300' },
    { card: 'border-rose-700/80 bg-rose-950/55', text: 'text-rose-300' },
  ],
}

// DASS-21: แสดงผลแยกรายด้าน ไม่รวมเป็นคะแนนรวม
const dimensionCards = computed(() => {
  const dims = assessmentResult.value.dimensions || {}
  const styles = isDarkMode.value ? SEVERITY_STYLES.dark : SEVERITY_STYLES.light
  return ['depression', 'anxiety', 'stress'].map((key) => {
    const severity = Math.min(Math.max(Number(dims[key]?.severity) || 0, 0), 4)
    return {
      key,
      label: t(`assessmentResult.dim.${key}`),
      levelLabel: t(`assessmentResult.severity.${severity}`),
      cardClass: styles[severity].card,
      textClass: styles[severity].text,
    }
  })
})

// PHQ-A result helpers
const phqaSeverity = computed(() =>
  Math.min(Math.max(Number(assessmentResult.value.phqa?.severity) || 0, 0), 4)
)
const phqaStyle = computed(() => {
  const styles = isDarkMode.value ? SEVERITY_STYLES.dark : SEVERITY_STYLES.light
  return styles[phqaSeverity.value]
})
const phqaSuicideRisk = computed(() => Boolean(assessmentResult.value.phqa?.suicideRisk))

const isSevere = computed(() => assessmentResult.value.level === 'SEVERE')

const goToPhqA = () => {
  router.push('/assessment/phq-a')
}

const goBack = () => {
  router.push('/')
}

const suggestionTitle = computed(() => {
  if (assessmentResult.value.level === 'NORMAL') return t('assessmentResult.titleNormal')
  if (assessmentResult.value.level === 'MODERATE') return t('assessmentResult.titleModerate')
  if (assessmentResult.value.level === 'SEVERE') return t('assessmentResult.titleSevere')
  return ''
})

const suggestionDetail = computed(() => {
  if (assessmentResult.value.level === 'NORMAL') return t('assessmentResult.detailNormal')
  if (assessmentResult.value.level === 'MODERATE') return t('assessmentResult.detailModerate')
  if (assessmentResult.value.level === 'SEVERE') return t('assessmentResult.detailSevere')
  return ''
})

const isLoadingLatest = ref(!assessmentStore.loaded)

const openEmergencyIfNeeded = () => {
  if (
    (isDepressionRiskInvite.value && hasAnyDassSevere.value) ||
    (!isDepressionRiskInvite.value && assessmentResult.value.level === 'SEVERE')
  ) {
    showEmergencyModal.value = true
  }
}

onMounted(async () => {
  if (!assessmentStore.loaded) {
    isLoadingLatest.value = true
    try {
      const res = await axios.get('/api/assessment/latest')
      if (res.data?.result) {
        assessmentStore.setFullResult(res.data.result)
      } else {
        router.replace('/assessment')
        return
      }
    } catch {
      router.replace('/assessment')
      return
    } finally {
      isLoadingLatest.value = false
    }
  }
  openEmergencyIfNeeded()
})

const closeModal = () => {
  showEmergencyModal.value = false
}

const openTermsModal = () => {
  showTermsModal.value = true
}

const closeTermsModal = () => {
  showTermsModal.value = false
  isAccepted.value = false
}

const proceedToChat = () => {
  if (isAccepted.value) {
    showTermsModal.value = false
    router.push('/chat')
  }
}
</script>
