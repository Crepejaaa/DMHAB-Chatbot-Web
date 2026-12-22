<template>
  <div class="flex flex-col space-y-8">
    
    <!-- Top Bar -->
    <header class="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-gray-200 pb-5">
      <div>
        <h1 class="text-3xl font-bold text-[#1E293B] tracking-tight">{{ $t('admin.dashboard.title') }}</h1>
        <p class="text-sm text-[#64748B]">{{ $t('admin.dashboard.subtitle') }}</p>
      </div>
      <div class="flex items-center gap-3">
        <button 
          @click="fetchStats" 
          :disabled="isLoading"
          class="px-3.5 py-1.5 bg-white border border-gray-200 text-[#1E293B] hover:text-[#0D9488] hover:border-[#0D9488] rounded-lg text-sm font-semibold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          :title="$t('admin.dashboard.refreshTitle')"
        >
          <svg :class="['w-3.5 h-3.5', isLoading ? 'animate-spin text-[#0D9488]' : '']" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
          </svg>
          {{ isLoading ? $t('admin.dashboard.fetching') : $t('admin.dashboard.refresh') }}
        </button>
        <div
          :class="hasLoadedStats && !errorMessage
            ? 'bg-[#0D9488]/10 text-[#0D9488] border-[#0D9488]/20'
            : errorMessage
              ? 'bg-rose-50 text-rose-700 border-rose-200'
              : 'bg-amber-50 text-amber-700 border-amber-200'"
          class="font-bold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 border"
        >
          <span
            :class="hasLoadedStats && !errorMessage ? 'bg-[#0D9488]' : errorMessage ? 'bg-rose-500' : 'bg-amber-500'"
            class="w-2 h-2 rounded-full"
          ></span>
          {{ isLoading ? $t('admin.dashboard.statusConnecting') : errorMessage ? $t('admin.dashboard.statusFailed') : hasLoadedStats ? $t('admin.dashboard.statusConnected') : $t('admin.dashboard.statusNotConnected') }}
        </div>
        <span class="text-xs text-[#64748B] font-mono hidden md:inline">{{ $t('admin.dashboard.date', { date: currentDate }) }}</span>
      </div>
    </header>

    <div v-if="errorMessage" role="alert" class="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
      {{ errorMessage }}
    </div>

    <!-- Top Stat Cards -->
    <section class="grid grid-cols-1 sm:grid-cols-2 gap-6">
      <!-- 1. จำนวนผู้ใช้ทั้งหมด -->
      <div class="bg-white p-6 rounded-2xl border border-gray-200">
        <div class="flex items-center justify-between mb-4">
          <span class="text-sm font-semibold text-[#64748B]">{{ $t('admin.dashboard.cardUsers') }}</span>
          <svg class="w-6 h-6 shrink-0 text-[#0D9488]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
            </svg>
        </div>
        <div class="flex items-baseline gap-2 mb-2">
          <span class="text-3xl font-bold text-[#1E293B]">{{ stats.totalUsers }}</span>
          <span class="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">{{ $t('admin.dashboard.accountsInSystem') }}</span>
        </div>
        <div class="text-xs text-[#64748B] flex items-center gap-2">
          <span>{{ $t('admin.dashboard.regularUsersCount', { n: stats.userRoles.users }) }}</span>
          <span>•</span>
          <span>{{ $t('admin.dashboard.adminsCount', { n: stats.userRoles.admins }) }}</span>
        </div>
      </div>

      <!-- 2. การประเมินสำเร็จ -->
      <div class="bg-white p-6 rounded-2xl border border-gray-200">
        <div class="flex items-center justify-between mb-4">
          <span class="text-sm font-semibold text-[#64748B]">{{ $t('admin.dashboard.cardAssessments') }}</span>
          <svg class="w-6 h-6 shrink-0 text-[#0D9488]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"></path>
            </svg>
        </div>
        <div class="flex items-baseline gap-2 mb-2">
          <span class="text-3xl font-bold text-[#1E293B]">{{ stats.assessmentsCompleted }}</span>
          <span class="text-xs font-semibold text-[#0D9488] bg-[#0D9488]/15 px-2 py-0.5 rounded-md">{{ $t('admin.dashboard.totalTimes') }}</span>
        </div>
        <div class="text-xs text-[#64748B] flex items-center gap-2">
          <span>{{ $t('admin.dashboard.savedToDb') }}</span>
        </div>
      </div>
    </section>

    <!-- Breakdown Section -->
    <section class="space-y-4">
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <!-- กล่องที่ 1: จำแนกผู้ใช้งานระบบ (User Role Breakdown) -->
        <div class="bg-white p-6 rounded-2xl border border-gray-200 flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-2">
              <span class="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">{{ $t('admin.dashboard.side1') }}</span>
              <span class="text-xs text-[#64748B]">{{ $t('admin.dashboard.totalAccounts', { n: stats.totalUsers }) }}</span>
            </div>
            <h3 class="text-base font-bold text-[#1E293B]">{{ $t('admin.dashboard.usersChartTitle') }}</h3>
            <p class="text-sm text-[#64748B] mb-6">{{ $t('admin.dashboard.usersChartDesc') }}</p>

            <div class="space-y-4">
              <div>
                <div class="flex justify-between text-xs font-semibold mb-1.5">
                  <span class="text-[#1E293B] flex items-center gap-1.5">
                    <span class="w-2.5 h-2.5 rounded-full bg-[#0D9488]"></span>
                    {{ $t('admin.dashboard.regularUser') }}
                  </span>
                  <span class="text-[#1E293B] font-bold">{{ $t('admin.dashboard.peoplePercent', { n: stats.userRoles.users, pct: userPercent }) }}</span>
                </div>
                <div class="h-3 w-full bg-gray-100 rounded-lg overflow-hidden">
                  <div 
                    class="h-full bg-[#0D9488] rounded-lg transition-all duration-200 ease-out"
                    :style="{ width: `${userPercent}%` }"
                  ></div>
                </div>
              </div>

              <div>
                <div class="flex justify-between text-xs font-semibold mb-1.5">
                  <span class="text-[#1E293B] flex items-center gap-1.5">
                    <span class="w-2.5 h-2.5 rounded-full bg-teal-400"></span>
                    {{ $t('admin.dashboard.adminUser') }}
                  </span>
                  <span class="text-[#1E293B] font-bold">{{ $t('admin.dashboard.peoplePercent', { n: stats.userRoles.admins, pct: adminPercent }) }}</span>
                </div>
                <div class="h-3 w-full bg-gray-100 rounded-lg overflow-hidden">
                  <div 
                    class="h-full bg-teal-400 rounded-lg transition-all duration-200 ease-out"
                    :style="{ width: `${adminPercent}%` }"
                  ></div>
                </div>
              </div>
            </div>
          </div>

          <div class="mt-6 pt-4 border-t border-gray-200 text-sm text-[#64748B]">
            <Lightbulb :size="16" :stroke-width="2" class="inline-block align-[-3px] mr-1" aria-hidden="true" />{{ $t('admin.dashboard.usersInsight', { pct: userPercent }) }}
          </div>
        </div>

        <!-- กล่องที่ 2: DASS-21 ด้านซึมเศร้า -->
        <div class="bg-white p-6 rounded-2xl border border-gray-200 flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-2">
              <span class="text-xs font-bold text-[#0D9488] bg-[#0D9488]/15 px-2.5 py-1 rounded-lg">{{ $t('admin.dashboard.dass21Badge') }}</span>
              <span class="text-xs text-[#64748B]">{{ $t('admin.dashboard.totalTimesSum', { n: stats.dass21.total }) }}</span>
            </div>
            <h3 class="text-base font-bold text-[#1E293B]">{{ $t('admin.dashboard.dass21Title') }}</h3>
            <p class="text-sm text-[#64748B] mb-6">{{ $t('admin.dashboard.dass21Desc', { n: stats.dass21.total }) }}</p>

            <div class="space-y-3.5">
              <div v-for="row in dass21Rows" :key="row.key">
                <div class="flex justify-between text-xs font-semibold mb-1">
                  <span class="text-[#1E293B] flex items-center gap-1.5">
                    <span :class="['w-2.5 h-2.5 rounded-full', row.dotClass]"></span>
                    {{ $t(`admin.dashboard.dass21Levels.${row.key}`) }}
                  </span>
                  <span :class="['font-bold', row.textClass]">{{ $t('admin.dashboard.timesPercent', { n: row.count, pct: row.pct }) }}</span>
                </div>
                <div class="h-2.5 w-full bg-gray-100 rounded-lg overflow-hidden">
                  <div 
                    :class="['h-full rounded-lg transition-all duration-200 ease-out', row.barClass]"
                    :style="{ width: `${row.pct}%` }"
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- กล่องที่ 3: PHQ-A -->
        <div class="bg-white p-6 rounded-2xl border border-gray-200 flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-2">
              <span class="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg">{{ $t('admin.dashboard.phqaBadge') }}</span>
              <span class="text-xs text-[#64748B]">{{ $t('admin.dashboard.totalTimesSum', { n: stats.phqa.total }) }}</span>
            </div>
            <h3 class="text-base font-bold text-[#1E293B]">{{ $t('admin.dashboard.phqaTitle') }}</h3>
            <p class="text-sm text-[#64748B] mb-6">{{ $t('admin.dashboard.phqaDesc', { n: stats.phqa.total }) }}</p>

            <div class="space-y-3.5">
              <div v-for="row in phqaRows" :key="row.key">
                <div class="flex justify-between text-xs font-semibold mb-1">
                  <span class="text-[#1E293B] flex items-center gap-1.5">
                    <span :class="['w-2.5 h-2.5 rounded-full', row.dotClass]"></span>
                    {{ $t(`admin.dashboard.phqaLevels.${row.key}`) }}
                  </span>
                  <span :class="['font-bold', row.textClass]">{{ $t('admin.dashboard.timesPercent', { n: row.count, pct: row.pct }) }}</span>
                </div>
                <div class="h-2.5 w-full bg-gray-100 rounded-lg overflow-hidden">
                  <div 
                    :class="['h-full rounded-lg transition-all duration-200 ease-out', row.barClass]"
                    :style="{ width: `${row.pct}%` }"
                  ></div>
                </div>
              </div>
            </div>
          </div>

          <div class="mt-6 pt-4 border-t border-gray-200 text-sm font-semibold text-rose-600 flex items-center gap-1.5">
            <ClipboardList :size="16" :stroke-width="2" class="shrink-0" aria-hidden="true" />
            <span>{{ $t('admin.dashboard.phqaSelfHarmRisk', { n: stats.phqa.selfHarmRisk }) }}</span>
          </div>
        </div>

      </div>

      <!-- หมายเหตุไม่นับผลแบบประเมินเดิม -->
      <p class="text-xs text-[#64748B]">
        {{ $t('admin.dashboard.legacyFootnote', { n: stats.legacyCount }) }}
      </p>
    </section>

  </div>
</template>

<script setup>
import { Lightbulb, ClipboardList } from '@lucide/vue'
import { dateLocale } from '../i18n'
import { ref, computed, onMounted } from 'vue'
import axios from '../api/axios'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const isLoading = ref(false)
const hasLoadedStats = ref(false)
const errorMessage = ref('')

const currentDate = computed(() => {
  const options = { year: 'numeric', month: 'long', day: 'numeric' }
  return new Date().toLocaleDateString(dateLocale(), options)
})

const stats = ref({
  totalUsers: 0,
  assessmentsCompleted: 0,
  userRoles: {
    users: 0,
    admins: 0
  },
  dass21: {
    total: 0,
    depression: {
      normal: 0,
      mild: 0,
      moderate: 0,
      severe: 0,
      extremelySevere: 0
    }
  },
  phqa: {
    total: 0,
    levels: {
      none: 0,
      mild: 0,
      moderate: 0,
      moderatelySevere: 0,
      severe: 0
    },
    selfHarmRisk: 0
  },
  legacyCount: 0,
  unparseableCount: 0
})

const fetchStats = async () => {
  isLoading.value = true
  errorMessage.value = ''
  try {
    const res = await axios.get('/api/admin/stats')
    const data = res.data
    const requiredCounts = [
      data?.totalUsers,
      data?.assessmentsCompleted,
      data?.userRoles?.users,
      data?.userRoles?.admins,
      data?.dass21?.total,
      data?.dass21?.depression?.normal,
      data?.dass21?.depression?.mild,
      data?.dass21?.depression?.moderate,
      data?.dass21?.depression?.severe,
      data?.dass21?.depression?.extremelySevere,
      data?.phqa?.total,
      data?.phqa?.levels?.none,
      data?.phqa?.levels?.mild,
      data?.phqa?.levels?.moderate,
      data?.phqa?.levels?.moderatelySevere,
      data?.phqa?.levels?.severe,
      data?.phqa?.selfHarmRisk,
      data?.legacyCount,
      data?.unparseableCount
    ]

    if (!requiredCounts.every(Number.isFinite)) {
      throw new Error(t('admin.dashboard.errInvalidStats'))
    }

    stats.value = data
    hasLoadedStats.value = true
  } catch (error) {
    console.error('Could not fetch admin stats from the backend:', error)
    errorMessage.value = error.response?.data?.error || error.message || t('admin.dashboard.errLoad')
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  fetchStats()
})

const calcPercent = (count, total) => {
  if (!total) return 0
  return Math.round((count / total) * 100)
}

const userPercent = computed(() => calcPercent(stats.value.userRoles.users, stats.value.totalUsers))
const adminPercent = computed(() => calcPercent(stats.value.userRoles.admins, stats.value.totalUsers))

const dass21Rows = computed(() => {
  const d = stats.value.dass21.depression
  const total = stats.value.dass21.total
  return [
    { key: 'normal', count: d.normal, pct: calcPercent(d.normal, total), dotClass: 'bg-emerald-500', barClass: 'bg-emerald-500', textClass: 'text-emerald-600' },
    { key: 'mild', count: d.mild, pct: calcPercent(d.mild, total), dotClass: 'bg-[#0D9488]', barClass: 'bg-[#0D9488]', textClass: 'text-[#0D9488]' },
    { key: 'moderate', count: d.moderate, pct: calcPercent(d.moderate, total), dotClass: 'bg-amber-500', barClass: 'bg-amber-500', textClass: 'text-amber-600' },
    { key: 'severe', count: d.severe, pct: calcPercent(d.severe, total), dotClass: 'bg-orange-500', barClass: 'bg-orange-500', textClass: 'text-orange-600' },
    { key: 'extremelySevere', count: d.extremelySevere, pct: calcPercent(d.extremelySevere, total), dotClass: 'bg-rose-500', barClass: 'bg-rose-500', textClass: 'text-rose-600' }
  ]
})

const phqaRows = computed(() => {
  const p = stats.value.phqa.levels
  const total = stats.value.phqa.total
  return [
    { key: 'none', count: p.none, pct: calcPercent(p.none, total), dotClass: 'bg-emerald-500', barClass: 'bg-emerald-500', textClass: 'text-emerald-600' },
    { key: 'mild', count: p.mild, pct: calcPercent(p.mild, total), dotClass: 'bg-[#0D9488]', barClass: 'bg-[#0D9488]', textClass: 'text-[#0D9488]' },
    { key: 'moderate', count: p.moderate, pct: calcPercent(p.moderate, total), dotClass: 'bg-amber-500', barClass: 'bg-amber-500', textClass: 'text-amber-600' },
    { key: 'moderatelySevere', count: p.moderatelySevere, pct: calcPercent(p.moderatelySevere, total), dotClass: 'bg-orange-500', barClass: 'bg-orange-500', textClass: 'text-orange-600' },
    { key: 'severe', count: p.severe, pct: calcPercent(p.severe, total), dotClass: 'bg-rose-500', barClass: 'bg-rose-500', textClass: 'text-rose-600' }
  ]
})
</script>
