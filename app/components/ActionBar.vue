<script setup lang="ts">
import type { IndentOption } from '~~/shared/types/json'

const emit = defineEmits<{
  beautify: []
  minify: []
  validate: []
}>()

const indent = defineModel<IndentOption>('indent', { default: '2' })
const autoFormat = defineModel<boolean>('autoFormat', { default: false })

const indentOptions: { label: string; value: IndentOption }[] = [
  { label: '2 spaces', value: '2' },
  { label: '3 spaces', value: '3' },
  { label: '4 spaces', value: '4' },
  { label: 'Tab', value: 'tab' },
]
</script>

<template>
  <div class="flex items-center gap-2 px-4 py-2 border-b border-border bg-bg-secondary flex-wrap">
    <button
      class="border border-accent/30 bg-accent/10 text-accent hover:bg-accent/20 rounded-md px-4 py-1.5 font-mono text-sm transition-all duration-300"
      title="Ctrl+Enter"
      @click="emit('beautify')"
    >
      Beautify
    </button>

    <select
      v-model="indent"
      class="bg-bg-input border border-border text-text-secondary rounded-md px-2 py-1.5 font-mono text-sm focus:border-accent/50 outline-none transition-all duration-300"
    >
      <option v-for="opt in indentOptions" :key="opt.value" :value="opt.value">
        {{ opt.label }}
      </option>
    </select>

    <button
      class="border border-border text-text-secondary hover:bg-accent-muted hover:text-accent rounded-md px-4 py-1.5 font-mono text-sm transition-all duration-300"
      title="Ctrl+Shift+V"
      @click="emit('validate')"
    >
      Validate
    </button>

    <button
      class="border border-border text-text-secondary hover:bg-accent-muted hover:text-accent rounded-md px-4 py-1.5 font-mono text-sm transition-all duration-300"
      title="Ctrl+Shift+M"
      @click="emit('minify')"
    >
      Minify
    </button>

    <div class="ml-auto flex items-center gap-2">
      <label class="flex items-center gap-2 cursor-pointer">
        <span class="text-xs text-text-muted font-mono">Auto-format on paste</span>
        <div class="relative">
          <input
            v-model="autoFormat"
            type="checkbox"
            class="sr-only peer"
          />
          <div class="w-8 h-4 bg-border rounded-full peer-checked:bg-accent/40 transition-colors duration-300" />
          <div class="absolute left-0.5 top-0.5 w-3 h-3 bg-text-muted rounded-full peer-checked:translate-x-4 peer-checked:bg-accent transition-all duration-300" />
        </div>
      </label>
    </div>
  </div>
</template>
