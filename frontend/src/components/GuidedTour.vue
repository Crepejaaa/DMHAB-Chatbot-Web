<template>
  <Teleport to="body">
    <div v-if="open" class="fixed inset-0 z-40">
      <!-- Backdrop (click blocker; dark fill only when no spotlight box-shadow is active) -->
      <div
        class="fixed inset-0"
        :class="showSpotlight ? 'bg-transparent' : 'bg-[rgba(2,30,27,0.62)]'"
        aria-hidden="true"
      ></div>

      <!-- Spotlight Highlight -->
      <div
        v-if="showSpotlight && spotlightStyle"
        class="guided-tour-transition fixed pointer-events-none"
        :style="spotlightStyle"
        aria-hidden="true"
      ></div>

      <!-- Intro Card (Step 0) -->
      <div
        v-if="currentStep === 0"
        class="fixed inset-0 flex items-center justify-center p-4"
      >
        <div
          role="dialog"
          aria-modal="true"
          :aria-labelledby="titleId"
          :class="[
            'guided-tour-transition w-full max-w-sm rounded-2xl border p-5 shadow-2xl',
            isDarkMode
              ? 'bg-[#1E293B] border-slate-700 text-slate-100'
              : 'bg-white border-teal-100 text-slate-900'
          ]"
        >
          <h2 :id="titleId" class="text-base font-bold leading-snug">
            {{ t(introTitleKey) }}
          </h2>
          <p
            :class="[
              'mt-2 text-sm leading-relaxed',
              isDarkMode ? 'text-slate-300' : 'text-[#475569]'
            ]"
          >
            {{ t(introBodyKey) }}
          </p>
          <div class="mt-5 flex items-center justify-end gap-2">
            <button
              type="button"
              @click="handleSkip"
              :class="[
                'min-h-[40px] px-4 py-2 rounded-xl text-sm font-semibold border transition-colors cursor-pointer',
                isDarkMode
                  ? 'border-slate-600 text-slate-200 hover:bg-slate-800'
                  : 'border-slate-200 text-[#475569] hover:bg-slate-50'
              ]"
            >
              {{ t('chat.tour.introSkip') }}
            </button>
            <button
              ref="primaryBtnRef"
              type="button"
              @click="startSteps"
              class="min-h-[40px] px-4 py-2 rounded-xl text-sm font-semibold bg-[#0D9488] hover:bg-[#045F54] text-white shadow-xs transition-colors cursor-pointer"
            >
              {{ t('chat.tour.introStart') }}
            </button>
          </div>
        </div>
      </div>

      <!-- Step Card (Step 1..N) -->
      <div
        v-else-if="activeStep"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="titleId"
        ref="tooltipRef"
        :class="[
          'guided-tour-transition fixed rounded-2xl border p-4 shadow-2xl',
          isDarkMode
            ? 'bg-[#1E293B] border-slate-700 text-slate-100'
            : 'bg-white border-teal-100 text-slate-900'
        ]"
        :style="tooltipStyle"
      >
        <!-- Arrow -->
        <div
          v-if="showSpotlight && arrowStyle"
          class="pointer-events-none absolute w-3 h-3 rotate-45"
          :class="isDarkMode ? 'bg-[#1E293B] border-slate-700' : 'bg-white border-teal-100'"
          :style="arrowStyle"
          aria-hidden="true"
        ></div>

        <!-- Top row: step counter + Skip -->
        <div class="flex items-center justify-between gap-2">
          <span
            :class="[
              'text-xs font-bold',
              isDarkMode ? 'text-teal-300' : 'text-[#0D9488]'
            ]"
          >
            {{ t('chat.tour.stepCounter', { n: currentStep, total: steps.length }) }}
          </span>
          <button
            type="button"
            @click="handleSkip"
            :class="[
              'min-h-[40px] px-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer',
              isDarkMode
                ? 'text-slate-300 hover:bg-slate-800 hover:text-white'
                : 'text-[#475569] hover:bg-slate-100 hover:text-slate-900'
            ]"
          >
            {{ t('chat.tour.skip') }}
          </button>
        </div>

        <!-- Content -->
        <h2 :id="titleId" class="mt-1 text-base font-bold leading-snug">
          {{ t(activeStep.titleKey) }}
        </h2>
        <p
          :class="[
            'mt-1.5 text-sm leading-relaxed',
            isDarkMode ? 'text-slate-300' : 'text-[#475569]'
          ]"
        >
          {{ t(activeStep.bodyKey) }}
        </p>

        <!-- Footer: Progress dots + Back / Next (Done) -->
        <div class="mt-4 flex items-center justify-between gap-2">
          <div class="flex items-center gap-1.5" aria-hidden="true">
            <span
              v-for="n in steps.length"
              :key="n"
              class="h-2 rounded-full transition-all"
              :class="
                n === currentStep
                  ? 'w-5 bg-[#0D9488]'
                  : (isDarkMode ? 'w-2 bg-slate-600' : 'w-2 bg-slate-300')
              "
            ></span>
          </div>

          <div class="flex items-center gap-2">
            <button
              v-if="currentStep > 1"
              type="button"
              @click="prevStep"
              :class="[
                'min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer',
                isDarkMode
                  ? 'border-slate-600 text-slate-200 hover:bg-slate-800'
                  : 'border-slate-200 text-[#475569] hover:bg-slate-50'
              ]"
            >
              {{ t('chat.tour.back') }}
            </button>
            <button
              ref="primaryBtnRef"
              type="button"
              @click="nextOrFinish"
              class="min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold bg-[#0D9488] hover:bg-[#045F54] text-white shadow-xs transition-colors cursor-pointer"
            >
              {{ isLastStep ? t('chat.tour.done') : t('chat.tour.next') }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { computed, inject, nextTick, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  steps: {
    type: Array,
    default: () => []
  },
  introTitleKey: {
    type: String,
    default: ''
  },
  introBodyKey: {
    type: String,
    default: ''
  },
  startAtStep: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['update:open', 'finish', 'skip'])

const { t } = useI18n()
const isDarkMode = inject('isDarkMode', ref(false))

const titleId = `guided-tour-title-${Math.random().toString(36).slice(2, 8)}`
const currentStep = ref(0)
const primaryBtnRef = ref(null)
const tooltipRef = ref(null)
const targetRect = ref(null)
const tooltipPos = ref({ top: 0, left: 0, width: 320, centered: true, placement: 'center' })
const arrowStyle = ref(null)

const activeStep = computed(() => {
  if (currentStep.value < 1 || currentStep.value > props.steps.length) return null
  return props.steps[currentStep.value - 1]
})

const isLastStep = computed(() => currentStep.value >= props.steps.length)

const showSpotlight = computed(() => currentStep.value >= 1 && Boolean(targetRect.value))

const spotlightStyle = computed(() => {
  if (!targetRect.value) return null
  const pad = 4
  return {
    top: `${targetRect.value.top - pad}px`,
    left: `${targetRect.value.left - pad}px`,
    width: `${targetRect.value.width + pad * 2}px`,
    height: `${targetRect.value.height + pad * 2}px`,
    borderRadius: '14px',
    boxShadow: '0 0 0 3px #5EEAD4, 0 0 0 4000px rgba(2,30,27,.62)'
  }
})

const tooltipStyle = computed(() => {
  const widthCss = tooltipPos.value.narrow ? 'calc(100vw - 32px)' : '320px'
  if (tooltipPos.value.centered) {
    return {
      width: widthCss,
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)'
    }
  }
  return {
    width: widthCss,
    top: `${tooltipPos.value.top}px`,
    left: `${tooltipPos.value.left}px`
  }
})

const isElementActuallyVisible = (el) => {
  const style = window.getComputedStyle(el)
  if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) {
    return false
  }
  const rect = el.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) return false
  // Exclude offscreen drawers (e.g. mobile sidebar translated to -100% X)
  if (rect.right <= 0 || rect.left >= window.innerWidth) return false
  return true
}

const findVisibleTarget = (targetName) => {
  if (!targetName) return null
  const nodes = document.querySelectorAll(`[data-tour="${targetName}"]`)
  for (const el of nodes) {
    if (isElementActuallyVisible(el)) {
      return el
    }
  }
  return null
}

const computeLayout = async (shouldScroll = false) => {
  const vw = window.innerWidth
  const vh = window.innerHeight
  const narrow = vw < 400
  const cardWidth = narrow ? vw - 32 : 320

  if (currentStep.value < 1 || !activeStep.value) {
    targetRect.value = null
    arrowStyle.value = null
    tooltipPos.value = { top: 0, left: 0, width: cardWidth, narrow, centered: true, placement: 'center' }
    return
  }

  const el = findVisibleTarget(activeStep.value.target)
  if (!el) {
    targetRect.value = null
    arrowStyle.value = null
    tooltipPos.value = { top: 0, left: 0, width: cardWidth, narrow, centered: true, placement: 'center' }
    return
  }

  if (shouldScroll && typeof el.scrollIntoView === 'function') {
    el.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }

  const rect = el.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0 || rect.right <= 0 || rect.left >= vw) {
    targetRect.value = null
    arrowStyle.value = null
    tooltipPos.value = { top: 0, left: 0, width: cardWidth, narrow, centered: true, placement: 'center' }
    return
  }

  targetRect.value = {
    top: rect.top,
    left: rect.left,
    width: rect.width,
    height: rect.height,
    right: rect.right,
    bottom: rect.bottom
  }

  await nextTick()
  const measuredHeight = tooltipRef.value?.offsetHeight || 200
  const margin = 12
  const gap = 14
  const pad = 4

  const spotTop = rect.top - pad
  const spotBottom = rect.bottom + pad
  const spotLeft = rect.left - pad
  const spotRight = rect.right + pad
  const centerX = rect.left + rect.width / 2
  const centerY = rect.top + rect.height / 2

  const clamp = (val, min, max) => Math.max(min, Math.min(max, val))

  let placement = 'bottom'
  let top = 0
  let left = 0

  const fitsBottom = spotBottom + gap + measuredHeight + margin <= vh
  const fitsTop = spotTop - gap - measuredHeight - margin >= 0
  const fitsRight = spotRight + gap + cardWidth + margin <= vw
  const fitsLeft = spotLeft - gap - cardWidth - margin >= 0

  if (fitsBottom) {
    placement = 'bottom'
    top = spotBottom + gap
    left = clamp(centerX - cardWidth / 2, margin, Math.max(margin, vw - cardWidth - margin))
  } else if (fitsTop) {
    placement = 'top'
    top = spotTop - gap - measuredHeight
    left = clamp(centerX - cardWidth / 2, margin, Math.max(margin, vw - cardWidth - margin))
  } else if (fitsRight) {
    placement = 'right'
    left = spotRight + gap
    top = clamp(centerY - measuredHeight / 2, margin, Math.max(margin, vh - measuredHeight - margin))
  } else if (fitsLeft) {
    placement = 'left'
    left = spotLeft - gap - cardWidth
    top = clamp(centerY - measuredHeight / 2, margin, Math.max(margin, vh - measuredHeight - margin))
  } else {
    // Fallback: pick whichever vertical side has more space and clamp into viewport
    const spaceBelow = vh - spotBottom
    const spaceAbove = spotTop
    placement = spaceBelow >= spaceAbove ? 'bottom' : 'top'
    top = clamp(
      placement === 'bottom' ? spotBottom + gap : spotTop - gap - measuredHeight,
      margin,
      Math.max(margin, vh - measuredHeight - margin)
    )
    left = clamp(centerX - cardWidth / 2, margin, Math.max(margin, vw - cardWidth - margin))
  }

  tooltipPos.value = { top, left, width: cardWidth, narrow, centered: false, placement }

  // Position arrow pointing toward target center
  const arrowSize = 12
  if (placement === 'bottom') {
    const arrowLeft = clamp(centerX - left - arrowSize / 2, 16, cardWidth - 28)
    arrowStyle.value = {
      top: '-6px',
      left: `${arrowLeft}px`,
      borderTopWidth: '1px',
      borderLeftWidth: '1px'
    }
  } else if (placement === 'top') {
    const arrowLeft = clamp(centerX - left - arrowSize / 2, 16, cardWidth - 28)
    arrowStyle.value = {
      bottom: '-6px',
      left: `${arrowLeft}px`,
      borderBottomWidth: '1px',
      borderRightWidth: '1px'
    }
  } else if (placement === 'right') {
    const arrowTop = clamp(centerY - top - arrowSize / 2, 16, measuredHeight - 28)
    arrowStyle.value = {
      left: '-6px',
      top: `${arrowTop}px`,
      borderBottomWidth: '1px',
      borderLeftWidth: '1px'
    }
  } else {
    const arrowTop = clamp(centerY - top - arrowSize / 2, 16, measuredHeight - 28)
    arrowStyle.value = {
      right: '-6px',
      top: `${arrowTop}px`,
      borderTopWidth: '1px',
      borderRightWidth: '1px'
    }
  }
}

const focusPrimary = async () => {
  await nextTick()
  primaryBtnRef.value?.focus()
}

const onViewportChange = () => {
  if (!props.open) return
  computeLayout(false)
}

const onKeydown = (e) => {
  if (!props.open) return
  if (e.key === 'Escape') {
    e.preventDefault()
    handleSkip()
  }
}

const attachListeners = () => {
  window.addEventListener('resize', onViewportChange)
  window.addEventListener('scroll', onViewportChange, true)
  window.addEventListener('keydown', onKeydown)
}

const detachListeners = () => {
  window.removeEventListener('resize', onViewportChange)
  window.removeEventListener('scroll', onViewportChange, true)
  window.removeEventListener('keydown', onKeydown)
}

const startSteps = () => {
  currentStep.value = props.steps.length > 0 ? 1 : 0
}

const prevStep = () => {
  if (currentStep.value > 1) {
    currentStep.value -= 1
  }
}

const nextOrFinish = () => {
  if (isLastStep.value) {
    emit('update:open', false)
    emit('finish')
  } else {
    currentStep.value += 1
  }
}

const handleSkip = () => {
  emit('update:open', false)
  emit('skip')
}

watch(
  () => props.open,
  async (isOpen) => {
    if (isOpen) {
      currentStep.value =
        props.startAtStep >= 1 && props.steps.length > 0
          ? Math.min(props.startAtStep, props.steps.length)
          : 0
      attachListeners()
      await nextTick()
      await computeLayout(true)
      await focusPrimary()
    } else {
      detachListeners()
      targetRect.value = null
      arrowStyle.value = null
    }
  }
)

watch(currentStep, async () => {
  if (!props.open) return
  await nextTick()
  await computeLayout(true)
  await focusPrimary()
})

onUnmounted(() => {
  detachListeners()
})
</script>

<style scoped>
.guided-tour-transition {
  transition: top 0.2s ease, left 0.2s ease, width 0.2s ease, height 0.2s ease, opacity 0.2s ease;
}

@media (prefers-reduced-motion: reduce) {
  .guided-tour-transition {
    transition: none !important;
  }
}
</style>
