<template>
  <!-- Global Toast Stack -->
  <div
    class="fixed top-4 right-3 left-3 sm:left-auto sm:right-4 z-[200] flex flex-col gap-2 sm:w-full sm:max-w-sm pointer-events-none"
    aria-live="polite"
  >
    <div
      v-for="toast in notificationState.toasts"
      :key="toast.id"
      role="status"
      :class="[
        'pointer-events-auto rounded-xl border px-3.5 py-2.5 shadow-lg text-xs sm:text-sm font-medium flex items-start justify-between gap-2.5 transition-all',
        toastClass(toast.type)
      ]"
    >
      <span class="leading-relaxed break-words flex-1">{{ toast.message }}</span>
      <button
        type="button"
        @click="dismissToast(toast.id)"
        class="shrink-0 opacity-75 hover:opacity-100 cursor-pointer p-0.5"
        aria-label="Close"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  </div>

  <!-- Global Confirm Dialog -->
  <div
    v-if="notificationState.confirmDialog"
    class="fixed inset-0 z-[210] overflow-y-auto"
    role="dialog"
    aria-modal="true"
  >
    <div class="flex min-h-screen items-center justify-center p-4">
      <div
        class="fixed inset-0 bg-slate-900/60 backdrop-blur-[2px]"
        @click="notificationState.confirmDialog.resolve(false)"
      ></div>
      <div
        :class="[
          'relative z-10 w-full max-w-sm rounded-2xl border p-5 shadow-2xl space-y-4',
          isDarkMode
            ? 'bg-[#0f172a] border-slate-700 text-slate-100'
            : 'bg-white border-slate-200 text-slate-900'
        ]"
      >
        <div class="space-y-1.5">
          <h3 v-if="notificationState.confirmDialog.title" class="text-base font-bold">
            {{ notificationState.confirmDialog.title }}
          </h3>
          <p :class="['text-xs sm:text-sm leading-relaxed', isDarkMode ? 'text-slate-300' : 'text-slate-600']">
            {{ notificationState.confirmDialog.message }}
          </p>
        </div>
        <div class="flex gap-2 justify-end">
          <button
            type="button"
            @click="notificationState.confirmDialog.resolve(false)"
            :class="[
              'px-4 py-2 rounded-xl border text-xs sm:text-sm font-semibold cursor-pointer',
              isDarkMode
                ? 'bg-slate-800 border-slate-600 text-slate-200 hover:bg-slate-700'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
            ]"
          >
            {{ notificationState.confirmDialog.cancelText || $t('assessmentResult.cancel') }}
          </button>
          <button
            type="button"
            @click="notificationState.confirmDialog.resolve(true)"
            class="px-4 py-2 rounded-xl bg-[#0D9488] hover:bg-[#045F54] text-white text-xs sm:text-sm font-semibold cursor-pointer"
          >
            {{ notificationState.confirmDialog.confirmText || 'OK' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { inject, ref } from 'vue'
import { notificationState, dismissToast } from '../utils/notify'

const isDarkMode = inject('isDarkMode', ref(false))

const toastClass = (type) => {
  if (type === 'error') {
    return isDarkMode.value
      ? 'bg-rose-950/95 border-rose-700 text-rose-100'
      : 'bg-rose-50 border-rose-200 text-rose-900'
  }
  if (type === 'warning') {
    return isDarkMode.value
      ? 'bg-amber-950/95 border-amber-700 text-amber-100'
      : 'bg-amber-50 border-amber-200 text-amber-900'
  }
  if (type === 'success') {
    return isDarkMode.value
      ? 'bg-emerald-950/95 border-emerald-700 text-emerald-100'
      : 'bg-emerald-50 border-emerald-200 text-emerald-900'
  }
  return isDarkMode.value
    ? 'bg-slate-900/95 border-slate-700 text-slate-100'
    : 'bg-white border-teal-200 text-slate-800'
}
</script>
