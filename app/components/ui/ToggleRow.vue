<script setup lang="ts">
/**
 * The whole row is the click target. The off state keeps full opacity, so
 * an inactive switch still reads as a real control rather than a disabled one.
 */
defineProps<{
  label: string
  description: string
}>()

const model = defineModel<boolean>({ default: false })
</script>

<template>
  <button
    type="button"
    role="switch"
    :aria-checked="model"
    class="flex w-full min-h-11 items-center gap-3 rounded-lg border border-border bg-bg-elevated px-3 py-2 text-left transition-colors duration-150 ease-out hover:border-border-strong"
    @click="model = !model"
  >
    <span
      class="flex size-7 shrink-0 items-center justify-center rounded-md border border-border text-text-secondary"
      aria-hidden="true"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        class="size-3.5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="m13 2-3 8h6l-3 8" />
      </svg>
    </span>

    <span class="min-w-0 flex-1">
      <span class="block truncate text-[13px] font-medium text-text">{{ label }}</span>
      <span class="block truncate text-[11px] text-text-tertiary">{{ description }}</span>
    </span>

    <span
      class="relative h-6 w-10 shrink-0 rounded-full border transition-colors duration-200 ease-out"
      :class="model ? 'border-accent bg-accent' : 'border-border-strong bg-bg-sunken'"
    >
      <span
        class="absolute top-0.5 left-0.5 size-4 rounded-full transition-transform duration-200 ease-out"
        :class="model ? 'translate-x-4 bg-white' : 'translate-x-0 bg-text-secondary'"
      />
    </span>
  </button>
</template>
