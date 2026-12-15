<template>
  <div
    :class="[
      'min-h-screen flex flex-col items-center justify-center px-4 py-12 font-sans transition-colors duration-200',
      isDarkMode ? 'dark-mode-page bg-[#0F172A] text-slate-100' : 'bg-[#FAF9F5] text-[#1E293B]'
    ]"
  >
    <div
      :class="[
        'w-full max-w-md rounded-2xl border p-6 sm:p-8 text-center space-y-5',
        isDarkMode
          ? 'bg-slate-900 border-slate-700'
          : 'bg-white border-gray-200'
      ]"
    >
      <div class="flex justify-end">
        <div class="bg-[#0D9488] rounded-lg">
          <LanguageSwitcher />
        </div>
      </div>

      <p class="text-5xl font-bold text-[#0D9488]">404</p>

      <div class="space-y-2">
        <h1
          :class="[
            'text-xl sm:text-2xl font-bold leading-snug',
            isDarkMode ? 'text-slate-100' : 'text-[#1E293B]'
          ]"
        >
          {{ $t('notFound.title') }}
        </h1>
        <p
          :class="[
            'text-sm leading-relaxed',
            isDarkMode ? 'text-slate-300' : 'text-[#64748B]'
          ]"
        >
          {{ $t('notFound.desc') }}
        </p>
      </div>

      <div class="pt-2">
        <router-link
          to="/"
          class="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[#0D9488] hover:bg-[#0D9488]/90 px-6 py-3 text-base font-bold text-white transition-all"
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
