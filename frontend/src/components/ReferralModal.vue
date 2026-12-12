<template>
  <div
    v-if="show"
    class="fixed inset-0 z-[120] overflow-y-auto"
    aria-labelledby="referral-modal-title"
    role="dialog"
    aria-modal="true"
  >
    <div class="flex min-h-screen items-center justify-center p-3 sm:p-4">
      <!-- Backdrop -->
      <div
        class="fixed inset-0 bg-slate-900/70 backdrop-blur-[2px] transition-opacity"
        aria-hidden="true"
        @click="handleBackdropClick"
      ></div>

      <!-- Modal Dialog (fits cleanly down to <= 400px viewport width) -->
      <div
        :class="[
          'referral-modal-surface relative z-10 w-full max-w-lg rounded-2xl border-2 p-4 sm:p-6 shadow-2xl transition-all',
          isDarkMode
            ? 'bg-[#0f172a] border-rose-500/80 text-slate-100'
            : 'bg-white border-rose-500 text-slate-900'
        ]"
      >
        <!-- Header -->
        <div class="flex items-start gap-3">
          <div
            :class="[
              'flex h-11 w-11 shrink-0 items-center justify-center rounded-full border',
              isDarkMode
                ? 'bg-rose-950/80 border-rose-700 text-rose-300'
                : 'bg-rose-50 border-rose-200 text-rose-600'
            ]"
          >
            <svg class="h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <div class="min-w-0 flex-1">
            <h3
              id="referral-modal-title"
              :class="[
                'text-base sm:text-lg font-extrabold leading-snug',
                isDarkMode ? 'text-rose-200' : 'text-rose-800'
              ]"
            >
              {{ $t('assessmentResult.referral.title') }}
            </h3>
            <p
              :class="[
                'mt-1 text-xs sm:text-sm leading-relaxed',
                isDarkMode ? 'text-slate-300' : 'text-slate-600'
              ]"
            >
              {{ $t('assessmentResult.referral.subtitle') }}
            </p>
          </div>
        </div>

        <!-- Channels List -->
        <div class="mt-4 space-y-2.5">
          <!-- 1. สายด่วนสุขภาพจิต 1323 + เหตุฉุกเฉิน 1669 -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <!-- 1323 -->
            <div
              :class="[
                'rounded-xl border p-3 flex flex-col justify-between gap-2.5',
                isDarkMode
                  ? 'bg-rose-950/45 border-rose-700/80'
                  : 'bg-rose-50/90 border-rose-200'
              ]"
            >
              <div>
                <p
                  :class="[
                    'text-sm font-bold',
                    isDarkMode ? 'text-rose-200' : 'text-rose-900'
                  ]"
                >
                  {{ $t('assessmentResult.referral.hotline1323Title') }}
                </p>
                <p
                  :class="[
                    'mt-0.5 text-xs leading-relaxed',
                    isDarkMode ? 'text-rose-100/90' : 'text-rose-800'
                  ]"
                >
                  {{ $t('assessmentResult.referral.hotline1323Desc') }}
                </p>
              </div>
              <a
                href="tel:1323"
                class="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-rose-600 px-3 py-2 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500 transition-colors"
              >
                <span>📞</span>
                <span>{{ $t('assessmentResult.referral.hotline1323Btn') }}</span>
              </a>
            </div>

            <!-- 1669 -->
            <div
              :class="[
                'rounded-xl border p-3 flex flex-col justify-between gap-2.5',
                isDarkMode
                  ? 'bg-amber-950/40 border-amber-700/80'
                  : 'bg-amber-50/90 border-amber-200'
              ]"
            >
              <div>
                <p
                  :class="[
                    'text-sm font-bold',
                    isDarkMode ? 'text-amber-200' : 'text-amber-900'
                  ]"
                >
                  {{ $t('assessmentResult.referral.hotline1669Title') }}
                </p>
                <p
                  :class="[
                    'mt-0.5 text-xs leading-relaxed',
                    isDarkMode ? 'text-amber-100/90' : 'text-amber-800'
                  ]"
                >
                  {{ $t('assessmentResult.referral.hotline1669Desc') }}
                </p>
              </div>
              <a
                href="tel:1669"
                class="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-600 px-3 py-2 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-colors"
              >
                <span>🚑</span>
                <span>{{ $t('assessmentResult.referral.hotline1669Btn') }}</span>
              </a>
            </div>
          </div>

          <!-- 2. ooca -->
          <div
            :class="[
              'rounded-xl border p-3',
              isDarkMode
                ? 'bg-slate-800/90 border-teal-700/80'
                : 'bg-teal-50/70 border-teal-200'
            ]"
          >
            <div class="flex flex-wrap items-center justify-between gap-1.5">
              <span
                :class="[
                  'text-sm font-bold',
                  isDarkMode ? 'text-teal-200' : 'text-teal-900'
                ]"
              >
                {{ $t('assessmentResult.referral.oocaTitle') }}
              </span>
              <span
                :class="[
                  'inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold',
                  isDarkMode
                    ? 'bg-teal-950 border-teal-600 text-teal-200'
                    : 'bg-white border-teal-300 text-teal-800'
                ]"
              >
                {{ $t('assessmentResult.referral.oocaBadge') }}
              </span>
            </div>
            <p
              :class="[
                'mt-1 text-xs leading-relaxed',
                isDarkMode ? 'text-slate-200' : 'text-slate-700'
              ]"
            >
              {{ $t('assessmentResult.referral.oocaDesc') }}
            </p>
            <a
              href="https://ooca.co/"
              target="_blank"
              rel="noopener"
              class="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#0D9488] px-3 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm hover:bg-[#045F54] focus:outline-none focus:ring-2 focus:ring-[#0D9488] transition-colors"
            >
              <span>{{ $t('assessmentResult.referral.oocaBtn') }}</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>

          <!-- 3. Alljit (พร้อมป้ายชัดเจนว่าไม่ใช่บุคลากรการแพทย์) -->
          <div
            :class="[
              'rounded-xl border p-3',
              isDarkMode
                ? 'bg-slate-800/90 border-slate-600'
                : 'bg-slate-50 border-slate-200'
            ]"
          >
            <div class="flex flex-wrap items-center justify-between gap-1.5">
              <span
                :class="[
                  'text-sm font-bold',
                  isDarkMode ? 'text-slate-100' : 'text-slate-900'
                ]"
              >
                {{ $t('assessmentResult.referral.alljitTitle') }}
              </span>
              <span
                :class="[
                  'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold',
                  isDarkMode
                    ? 'bg-amber-950 border-amber-500 text-amber-200'
                    : 'bg-amber-100 border-amber-400 text-amber-900'
                ]"
              >
                <span>⚠️</span>
                <span>{{ $t('assessmentResult.referral.alljitNonMedicalBadge') }}</span>
              </span>
            </div>
            <p
              :class="[
                'mt-1 text-xs leading-relaxed',
                isDarkMode ? 'text-slate-300' : 'text-slate-700'
              ]"
            >
              {{ $t('assessmentResult.referral.alljitDesc') }}
            </p>
            <a
              href="https://alljit.com/"
              target="_blank"
              rel="noopener"
              :class="[
                'mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs sm:text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500',
                isDarkMode
                  ? 'bg-slate-700 border-slate-500 text-slate-100 hover:bg-slate-600'
                  : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-100'
              ]"
            >
              <span>{{ $t('assessmentResult.referral.alljitBtn') }}</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>

        <!-- Footer Action -->
        <div class="mt-4 flex flex-col sm:flex-row gap-2">
          <slot name="actions">
            <button
              v-if="closable"
              type="button"
              @click="$emit('close')"
              :class="[
                'inline-flex w-full justify-center rounded-lg border px-4 py-2.5 text-xs sm:text-sm font-semibold shadow-xs transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-teal-500',
                isDarkMode
                  ? 'bg-slate-800 border-slate-600 text-slate-100 hover:bg-slate-700'
                  : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
              ]"
            >
              {{ closeText || $t('assessmentResult.referral.close') }}
            </button>
          </slot>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { inject, ref } from 'vue'

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  closable: {
    type: Boolean,
    default: true,
  },
  closeText: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['close'])

const isDarkMode = inject('isDarkMode', ref(false))

const handleBackdropClick = () => {
  if (props.closable) {
    emit('close')
  }
}
</script>
