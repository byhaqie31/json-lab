<script setup lang="ts">
import { sampleJsonString } from '~/utils/sampleData'

const model = defineModel<string>({ default: '' })
const emit = defineEmits<{ paste: [text: string] }>()

const { paste: clipboardPaste } = useClipboard()
const { show } = useToast()

const textareaRef = ref<HTMLTextAreaElement | null>(null)
const gutterRef = ref<HTMLElement | null>(null)

const lineCount = computed(() => (model.value ? model.value.split('\n').length : 1))
const charCount = computed(() => model.value.length)

/**
 * One text node rather than one element per line. At 50k lines the
 * element-per-line version costs 50k DOM nodes and visibly stalls the
 * browser; a single <pre> costs one.
 */
const gutterText = computed(() =>
  Array.from({ length: lineCount.value }, (_, i) => i + 1).join('\n'),
)

const isLarge = computed(() => model.value.length > 1_048_576)

function clear() {
  model.value = ''
  textareaRef.value?.focus()
}

async function pasteFromClipboard() {
  const text = await clipboardPaste()
  if (!text) {
    show('Clipboard is empty or unavailable')
    return
  }
  model.value = text
  emit('paste', text)
}

function loadSample() {
  model.value = sampleJsonString
  emit('paste', sampleJsonString)
}

function onPaste() {
  nextTick(() => emit('paste', model.value))
}

/** Keep the gutter aligned with the textarea via a ref, not DOM traversal. */
function syncScroll() {
  const gutter = gutterRef.value
  const textarea = textareaRef.value
  if (gutter && textarea) gutter.scrollTop = textarea.scrollTop
}
</script>

<template>
  <section class="flex h-full flex-col" aria-label="JSON input">
    <div class="flex items-center gap-2 border-b border-border px-3 py-1.5 sm:px-4">
      <h2 class="text-[12px] font-medium text-text-secondary">Input</h2>
      <div class="ml-auto flex items-center gap-1.5">
        <AppButton class="!px-2.5 !text-xs" @click="loadSample">Sample</AppButton>
        <AppButton class="!px-2.5 !text-xs" @click="pasteFromClipboard">Paste</AppButton>
        <AppButton class="!px-2.5 !text-xs" @click="clear">Clear</AppButton>
      </div>
    </div>

    <p
      v-if="isLarge"
      class="border-b border-warning/30 bg-warning/10 px-3 py-1.5 text-[11px] text-text sm:px-4"
    >
      Large input (over 1&nbsp;MB). Formatting may take a moment.
    </p>

    <div class="flex min-h-0 flex-1">
      <pre
        ref="gutterRef"
        aria-hidden="true"
        class="tabular shrink-0 overflow-hidden border-r border-border bg-bg-secondary py-3 pr-3 pl-2 text-right font-mono text-[13px] leading-relaxed text-text-tertiary select-none"
        style="min-width: 3rem"
        >{{ gutterText }}</pre>

      <textarea
        ref="textareaRef"
        v-model="model"
        aria-label="JSON input"
        class="min-w-0 flex-1 resize-none bg-bg-sunken p-3 font-mono text-[13px] leading-relaxed text-text outline-none placeholder:text-text-tertiary focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-inset"
        placeholder="Paste your JSON here…"
        spellcheck="false"
        autocomplete="off"
        autocorrect="off"
        autocapitalize="off"
        @paste="onPaste"
        @scroll="syncScroll"
      />
    </div>

    <div
      class="tabular flex items-center justify-between border-t border-border px-3 py-1.5 text-[11px] text-text-tertiary sm:px-4"
    >
      <span>{{ lineCount.toLocaleString() }} lines</span>
      <span>{{ charCount.toLocaleString() }} chars</span>
    </div>
  </section>
</template>
