<script setup lang="ts">
import type { IndentOption } from '~~/shared/types/json'

const emit = defineEmits<{
  beautify: []
  minify: []
  validate: []
}>()

const indent = defineModel<IndentOption>('indent', { default: '2' })
const autoFormat = defineModel<boolean>('autoFormat', { default: false })

const indentOptions: readonly { label: string; value: IndentOption }[] = [
  { label: '2 spaces', value: '2' },
  { label: '3 spaces', value: '3' },
  { label: '4 spaces', value: '4' },
  { label: 'Tab', value: 'tab' },
]
</script>

<template>
  <div class="border-b border-border bg-bg-secondary px-3 py-2 sm:px-4">
    <div class="flex flex-wrap items-center gap-2">
      <AppButton variant="primary" @click="emit('beautify')">
        Beautify
        <kbd class="hidden text-[11px] font-normal opacity-60 sm:inline">⌘↵</kbd>
      </AppButton>

      <AppButton @click="emit('validate')">Validate</AppButton>
      <AppButton @click="emit('minify')">Minify</AppButton>

      <div class="hidden h-6 w-px shrink-0 bg-border sm:block" />

      <PillGroup v-model="indent" :options="indentOptions" label="Indentation" />

      <!-- Full width on phones; a fixed-width card once the bar has room. -->
      <div class="w-full lg:ml-auto lg:w-72">
        <ToggleRow
          v-model="autoFormat"
          label="Auto-format on paste"
          description="Format automatically when you paste"
        />
      </div>
    </div>
  </div>
</template>
