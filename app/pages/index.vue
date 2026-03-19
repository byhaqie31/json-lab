<script setup lang="ts">
import type { IndentOption, ValidationResult, JsonStats, JsonValue } from '~~/shared/types/json'

const { parse, validate, beautify, minify } = useJsonParser()
const { calculate } = useJsonStats()

// State
const input = ref('')
const formatted = ref('')
const minified_ = ref('')
const parsedData = ref<JsonValue | null>(null)
const indent = ref<IndentOption>('2')
const autoFormat = ref(false)
const validation = ref<ValidationResult>({ valid: true })
const stats = ref<JsonStats>({ keys: 0, values: 0, maxDepth: 0, rawSize: 0, minifiedSize: 0 })

// Draggable divider
const leftWidth = ref(50)
const isDragging = ref(false)
const containerRef = ref<HTMLElement | null>(null)

// Debounced validation
let validateTimeout: ReturnType<typeof setTimeout> | null = null

watch(input, (val) => {
  if (validateTimeout) clearTimeout(validateTimeout)
  validateTimeout = setTimeout(() => {
    if (val.trim()) {
      validation.value = validate(val)
      const { data } = parse(val)
      parsedData.value = data
      stats.value = calculate(val, data)
    } else {
      validation.value = { valid: true }
      parsedData.value = null
      stats.value = { keys: 0, values: 0, maxDepth: 0, rawSize: 0, minifiedSize: 0 }
    }
  }, 300)
})

function doBeautify() {
  if (!input.value.trim()) return
  const result = beautify(input.value, indent.value)
  formatted.value = result
  const { data, error } = parse(input.value)
  if (!error) {
    parsedData.value = data
    minified_.value = minify(input.value)
  }
}

function doMinify() {
  if (!input.value.trim()) return
  const result = minify(input.value)
  minified_.value = result
  formatted.value = beautify(input.value, indent.value)
  const { data } = parse(input.value)
  parsedData.value = data
}

function doValidate() {
  if (!input.value.trim()) return
  validation.value = validate(input.value)
}

function handlePaste() {
  if (autoFormat.value) {
    nextTick(() => doBeautify())
  }
}

// Keyboard shortcuts
function handleKeydown(e: KeyboardEvent) {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    e.preventDefault()
    doBeautify()
  }
  if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'M') {
    e.preventDefault()
    doMinify()
  }
  if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'V') {
    // Only intercept if not in an input — let normal paste work
    if (document.activeElement?.tagName !== 'TEXTAREA' && document.activeElement?.tagName !== 'INPUT') {
      e.preventDefault()
      doValidate()
    }
  }
}

// Draggable divider
function startDrag(e: PointerEvent) {
  isDragging.value = true
  const startX = e.clientX
  const startWidth = leftWidth.value
  const container = containerRef.value
  if (!container) return

  const containerWidth = container.offsetWidth

  function onMove(ev: PointerEvent) {
    const delta = ev.clientX - startX
    const newWidth = startWidth + (delta / containerWidth) * 100
    leftWidth.value = Math.max(20, Math.min(80, newWidth))
  }

  function onUp() {
    isDragging.value = false
    document.removeEventListener('pointermove', onMove)
    document.removeEventListener('pointerup', onUp)
  }

  document.addEventListener('pointermove', onMove)
  document.addEventListener('pointerup', onUp)
}

onMounted(() => {
  document.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown)
  if (validateTimeout) clearTimeout(validateTimeout)
})
</script>

<template>
  <div class="flex flex-col h-screen bg-bg-primary">
    <TopBar />
    <ActionBar
      v-model:indent="indent"
      v-model:auto-format="autoFormat"
      @beautify="doBeautify"
      @minify="doMinify"
      @validate="doValidate"
    />

    <!-- Main panels -->
    <div
      ref="containerRef"
      class="flex-1 flex flex-col md:flex-row overflow-hidden"
      :class="{ 'select-none': isDragging }"
    >
      <!-- Left panel: Input -->
      <div
        class="md:h-full overflow-hidden border-r border-border bg-bg-secondary"
        :style="{ width: `${leftWidth}%` }"
        :class="{ 'hidden md:block': false }"
        style="min-height: 300px"
      >
        <InputEditor v-model="input" @paste="handlePaste" />
      </div>

      <!-- Draggable divider -->
      <div
        class="hidden md:flex items-center justify-center w-1.5 cursor-col-resize bg-border/50 hover:bg-accent/30 transition-colors duration-200 shrink-0"
        :class="{ 'bg-accent/30': isDragging }"
        @pointerdown="startDrag"
      >
        <div class="w-0.5 h-8 bg-text-muted/30 rounded-full" />
      </div>

      <!-- Right panel: Output -->
      <div
        class="flex-1 md:h-full overflow-hidden bg-bg-secondary"
        style="min-height: 300px"
      >
        <OutputPanel :formatted="formatted" :minified="minified_" :data="parsedData" />
      </div>
    </div>

    <StatusBar :validation="validation" :stats="stats" :has-input="!!input.trim()" />
    <ToastNotification />
  </div>
</template>
