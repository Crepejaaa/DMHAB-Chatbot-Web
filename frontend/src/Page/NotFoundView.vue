<template>
  <div
    :class="[
      'min-h-screen flex flex-col items-center justify-center px-4 py-12 font-sans transition-colors duration-300',
      isDarkMode ? 'dark-mode-page bg-[#0F172A] text-slate-100' : 'bg-[#FAF9F5] text-[#1E293B]'
    ]"
  >
    <div
      :class="[
        'w-full max-w-md rounded-3xl border p-6 sm:p-8 text-center shadow-xl space-y-5',
        isDarkMode
          ? 'bg-slate-900 border-teal-800/80'
          : 'bg-white border-teal-100'
      ]"
    >
      <div class="flex justify-end">
        <div class="bg-[#045F54] rounded-full">
          <LanguageSwitcher />
        </div>
      </div>

      <div class="mx-auto w-20 h-20 rounded-full bg-gradient-to-br from-[#045F54] to-[#0D9488] text-white flex items-center justify-center text-3xl font-extrabold shadow-md">
        404
      </div>

      <div class="space-y-2">
        <h1
          :class="[
            'text-xl sm:text-2xl font-extrabold leading-snug',
            isDarkMode ? 'text-teal-200' : 'text-[#045F54]'
          ]"
        >
          {{ $t('notFound.title') }}
        </h1>
        <p
          :class="[
            'text-xs sm:text-sm leading-relaxed',
            isDarkMode ? 'text-slate-300' : 'text-slate-600'
          ]"
        >
          {{ $t('notFound.desc') }}
        </p>
      </div>

      <div class="pt-2">
        <router-link
          to="/"
          class="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#045F54] to-[#0D9488] hover:from-[#034d44] hover:to-[#0b8277] px-6 py-3 text-sm font-bold text-white shadow-md transition-all"
        >
          {{ $t('notFound.backHome') }}
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { inject, ref } from 'vue'
import LanguageSwitcher from '../components/LanguageSwitcher.vue'

const isDarkMode = inject('isDarkMode', ref(false))
</script>
