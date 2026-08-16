<script setup lang="ts">
import type { ValidationResult, JsonStats } from '~~/shared/types/json'

const props = defineProps<{
  validation: ValidationResult
  stats: JsonStats
  hasInput: boolean
}>()

const { formatBytes } = useJsonStats()

/** The coloured dot alone does not reach a screen reader, so validity is
 *  also stated in words inside a live region. */
const statusMessage = computed(() => {
  if (!props.hasInput) return 'Waiting for input'
  if (props.validation.valid) return 'Valid JSON'
  return `Invalid JSON: ${props.validation.friendlyMessage || props.validation.error || 'unknown error'}`
})
</script>

<template>
  <footer
    class="flex items-center justify-between gap-3 border-t border-border bg-bg-secondary px-3 py-2 text-[11px] sm:px-4 sm:text-xs"
  >
    <!-- Validation status -->
    <p role="status" aria-live="polite" class="flex min-w-0 items-center gap-2">
      <span
        aria-hidden="true"
        class="size-2 shrink-0 rounded-full"
        :class="!hasInput ? 'bg-border-strong' : validation.valid ? 'bg-success' : 'bg-danger'"
      />
      <span
        class="truncate"
        :class="
          !hasInput ? 'text-text-tertiary' : validation.valid ? 'text-success' : 'text-danger'
        "
      >
        {{ statusMessage }}
      </span>
    </p>

    <!-- Stats -->
    <p
      v-if="hasInput && validation.valid"
      class="tabular hidden shrink-0 text-text-tertiary md:block"
    >
      {{ stats.keys }} keys · {{ stats.values }} values · {{ stats.maxDepth }} deep
    </p>

    <p v-if="hasInput" class="tabular hidden shrink-0 text-text-tertiary sm:block">
      {{ formatBytes(stats.rawSize) }}
      <template v-if="validation.valid">→ {{ formatBytes(stats.minifiedSize) }}</template>
    </p>
  </footer>
</template>
