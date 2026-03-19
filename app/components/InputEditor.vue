<script setup lang="ts">
import { sampleJsonString } from '~/utils/sampleData'

const model = defineModel<string>({ default: '' })
const emit = defineEmits<{ paste: [text: string] }>()

const { paste: clipboardPaste } = useClipboard()

const textareaRef = ref<HTMLTextAreaElement | null>(null)

const lineCount = computed(() => {
  if (!model.value) return 1
  return model.value.split('\n').length
})

const charCount = computed(() => model.value.length)

const lineNumbers = computed(() => {
  return Array.from({ length: lineCount.value }, (_, i) => i + 1)
})

const sizeWarning = computed(() => {
  return model.value.length > 1_048_576
})

function clear() {
  model.value = ''
  textareaRef.value?.focus()
}

async function pasteFromClipboard() {
  const text = await clipboardPaste()
  if (text) {
    model.value = text
    emit('paste', text)
  }
}

function loadSample() {
  model.value = sampleJsonString
}

function handlePaste(e: ClipboardEvent) {
  nextTick(() => {
    emit('paste', model.value)
  })
}

function syncScroll(e: Event) {
  const target = e.target as HTMLTextAreaElement
  const lineNumberEl = target.previousElementSibling as HTMLElement
  if (lineNumberEl) {
    lineNumberEl.scrollTop = target.scrollTop
  }
}
</script>

<template>
  <div class="flex flex-col h-full">
    <!-- Toolbar -->
    <div class="flex items-center gap-2 px-3 py-2 border-b border-border">
      <span class="font-mono text-xs text-text-muted">Input</span>
      <div class="ml-auto flex items-center gap-1.5">
        <button
          class="border border-border text-text-muted hover:text-accent hover:border-accent/30 rounded px-2.5 py-1 font-mono text-xs transition-all duration-300"
          @click="loadSample"
        >
          Load sample
        </button>
        <button
          class="border border-border text-text-muted hover:text-accent hover:border-accent/30 rounded px-2.5 py-1 font-mono text-xs transition-all duration-300"
          @click="pasteFromClipboard"
        >
          Paste
        </button>
        <button
          class="border border-border text-text-muted hover:text-error hover:border-error/30 rounded px-2.5 py-1 font-mono text-xs transition-all duration-300"
          @click="clear"
        >
          Clear
        </button>
      </div>
    </div>

    <!-- Size warning -->
    <div
      v-if="sizeWarning"
      class="px-3 py-1.5 bg-type-number/10 border-b border-type-number/30 text-type-number text-xs font-mono"
    >
      Large input detected (>1MB). Processing may be slow.
    </div>

    <!-- Editor area -->
    <div class="flex-1 relative overflow-hidden">
      <div class="absolute inset-0 flex">
        <!-- Line numbers -->
        <div
          class="py-3 pl-2 pr-3 text-right text-text-muted font-mono text-sm select-none overflow-hidden border-r border-border bg-bg-primary shrink-0 leading-[1.625]"
          style="min-width: 3rem"
        >
          <div v-for="n in lineNumbers" :key="n">{{ n }}</div>
        </div>

        <!-- Textarea -->
        <textarea
          ref="textareaRef"
          v-model="model"
          class="flex-1 w-full h-full p-3 bg-bg-input text-text-primary font-mono text-sm resize-none outline-none leading-[1.625] placeholder:text-text-muted/50"
          placeholder="Paste your JSON here..."
          spellcheck="false"
          autocomplete="off"
          autocorrect="off"
          autocapitalize="off"
          @paste="handlePaste"
          @scroll="syncScroll"
        />
      </div>
    </div>

    <!-- Footer -->
    <div class="flex items-center justify-between px-3 py-1.5 border-t border-border text-xs text-text-muted font-mono">
      <span>{{ lineCount }} lines</span>
      <span>{{ charCount.toLocaleString() }} chars</span>
    </div>
  </div>
</template>
