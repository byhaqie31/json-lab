<script setup lang="ts">
import type {
  IndentOption,
  ValidationResult,
  JsonStats,
  JsonValue,
  OutputTab,
} from '~~/shared/types/json'
import type { ConversionDirection } from '~~/shared/types/convert'

const { parse, validate, beautify, minify } = useJsonParser()
const { calculate } = useJsonStats()
const { show: showToast } = useToast()

const input = ref('')
const formatted = ref('')
const minifiedOutput = ref('')
// shallowRef: the document is replaced wholesale, never mutated in place,
// so deep reactivity would walk every node of a large payload for nothing.
// It also keeps the recursive JsonValue type inside TypeScript's
// instantiation depth limit.
const parsedData = shallowRef<JsonValue | null>(null)
const indent = ref<IndentOption>('2')
const autoFormat = ref(false)
const validation = ref<ValidationResult>({ valid: true })
const stats = ref<JsonStats>({ keys: 0, values: 0, maxDepth: 0, rawSize: 0, minifiedSize: 0 })
const activeTab = ref<OutputTab>('formatted')
const convertDirection = ref<ConversionDirection>('json-to-yaml')

/**
 * Below `md` the panes cannot sit side by side. Stacking them would give
 * each about a third of a 375px viewport, so one shows at a time instead.
 */
const mobilePane = ref<'input' | 'output'>('input')

const splitPercent = ref(50)
const isDragging = ref(false)
const containerRef = ref<HTMLElement | null>(null)

const hasInput = computed(() => input.value.trim().length > 0)

let validateTimeout: ReturnType<typeof setTimeout> | null = null

watch(input, (value) => {
  if (validateTimeout) clearTimeout(validateTimeout)
  validateTimeout = setTimeout(() => {
    if (!value.trim()) {
      validation.value = { valid: true }
      parsedData.value = null
      stats.value = { keys: 0, values: 0, maxDepth: 0, rawSize: 0, minifiedSize: 0 }
      return
    }
    validation.value = validate(value)
    const { data } = parse(value)
    parsedData.value = data
    stats.value = calculate(value, data)
  }, 300)
})

// Changing the indent width reformats what is already on screen. Requiring
// a second click on Beautify makes the control look broken.
watch(indent, () => {
  if (formatted.value) formatted.value = beautify(input.value, indent.value)
})

/** Recompute every derived view from the current input, valid or not. */
function refreshOutputs() {
  const { data } = parse(input.value)
  parsedData.value = data
  formatted.value = beautify(input.value, indent.value)
  minifiedOutput.value = minify(input.value)
}

function doBeautify() {
  if (!hasInput.value) return
  refreshOutputs()
  activeTab.value = 'formatted'
  mobilePane.value = 'output'
}

function doMinify() {
  if (!hasInput.value) return
  refreshOutputs()
  activeTab.value = 'minified'
  mobilePane.value = 'output'
}

function doValidate() {
  if (!hasInput.value) return
  validation.value = validate(input.value)
  showToast(
    validation.value.valid
      ? 'Valid JSON'
      : validation.value.friendlyMessage || validation.value.error || 'Invalid JSON',
  )
}

function handlePaste() {
  if (autoFormat.value) nextTick(() => doBeautify())
}

function handleKeydown(e: KeyboardEvent) {
  const meta = e.ctrlKey || e.metaKey
  if (!meta) return

  if (e.key === 'Enter') {
    e.preventDefault()
    doBeautify()
    return
  }
  if (e.shiftKey && (e.key === 'M' || e.key === 'm')) {
    e.preventDefault()
    doMinify()
  }
}

/* ---- Split divider ---------------------------------------------------- */

function applyDelta(deltaPx: number, startPercent: number, width: number) {
  splitPercent.value = Math.max(20, Math.min(80, startPercent + (deltaPx / width) * 100))
}

function startDrag(e: PointerEvent) {
  const container = containerRef.value
  if (!container) return

  isDragging.value = true
  const startX = e.clientX
  const startPercent = splitPercent.value
  const width = container.offsetWidth

  function onMove(ev: PointerEvent) {
    applyDelta(ev.clientX - startX, startPercent, width)
  }

  function onUp() {
    isDragging.value = false
    document.removeEventListener('pointermove', onMove)
    document.removeEventListener('pointerup', onUp)
  }

  document.addEventListener('pointermove', onMove)
  document.addEventListener('pointerup', onUp)
}

function onDividerKeydown(e: KeyboardEvent) {
  const step = e.shiftKey ? 10 : 2
  if (e.key === 'ArrowLeft') {
    e.preventDefault()
    splitPercent.value = Math.max(20, splitPercent.value - step)
  } else if (e.key === 'ArrowRight') {
    e.preventDefault()
    splitPercent.value = Math.min(80, splitPercent.value + step)
  } else if (e.key === 'Home') {
    e.preventDefault()
    splitPercent.value = 50
  }
}

onMounted(() => document.addEventListener('keydown', handleKeydown))
onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown)
  if (validateTimeout) clearTimeout(validateTimeout)
})
</script>

<template>
  <div class="flex h-[100dvh] flex-col overflow-hidden bg-bg">
    <TopBar />
    <ActionBar
      v-model:indent="indent"
      v-model:auto-format="autoFormat"
      @beautify="doBeautify"
      @minify="doMinify"
      @validate="doValidate"
    />

    <!-- Pane switch, phones only -->
    <div class="border-b border-border bg-bg-secondary px-3 py-2 md:hidden">
      <div role="tablist" aria-label="Pane" class="flex gap-1.5">
        <button
          v-for="pane in ['input', 'output'] as const"
          :key="pane"
          type="button"
          role="tab"
          :aria-selected="mobilePane === pane"
          class="min-h-11 flex-1 rounded-lg border text-[13px] font-medium capitalize transition-colors duration-150 ease-out"
          :class="
            mobilePane === pane
              ? 'border-accent bg-accent-soft text-accent'
              : 'border-border text-text-secondary'
          "
          @click="mobilePane = pane"
        >
          {{ pane }}
        </button>
      </div>
    </div>

    <main
      ref="containerRef"
      class="flex min-h-0 flex-1 flex-col md:flex-row"
      :class="isDragging ? 'select-none' : ''"
      :style="{ '--split': `${splitPercent}%` }"
    >
      <!-- The split width is a custom property applied only from `md` up.
           Binding `width` directly would leave the input pane at 50% of a
           375px screen. -->
      <div
        class="min-h-0 flex-1 border-border md:h-full md:w-[var(--split)] md:flex-none md:border-r"
        :class="mobilePane === 'input' ? 'flex flex-col' : 'hidden md:flex md:flex-col'"
      >
        <InputEditor v-model="input" @paste="handlePaste" />
      </div>

      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize panels"
        :aria-valuenow="Math.round(splitPercent)"
        :aria-valuemin="20"
        :aria-valuemax="80"
        tabindex="0"
        class="hidden w-1.5 shrink-0 cursor-col-resize items-center justify-center bg-border/60 transition-colors duration-150 ease-out hover:bg-accent/40 md:flex"
        :class="isDragging ? 'bg-accent/40' : ''"
        @pointerdown="startDrag"
        @keydown="onDividerKeydown"
      >
        <span aria-hidden="true" class="h-8 w-0.5 rounded-full bg-text-tertiary/40" />
      </div>

      <div
        class="min-h-0 flex-1 md:h-full"
        :class="mobilePane === 'output' ? 'flex flex-col' : 'hidden md:flex md:flex-col'"
      >
        <OutputPanel
          v-model:active-tab="activeTab"
          v-model:direction="convertDirection"
          :formatted="formatted"
          :minified="minifiedOutput"
          :data="parsedData"
          :source="input"
          :indent="indent"
        />
      </div>
    </main>

    <StatusBar :validation="validation" :stats="stats" :has-input="hasInput" />
    <ToastNotification />
  </div>
</template>
