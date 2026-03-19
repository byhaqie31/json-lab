<script setup lang="ts">
import type { ValidationResult, JsonStats } from '~~/shared/types/json'

const props = defineProps<{
  validation: ValidationResult
  stats: JsonStats
  hasInput: boolean
}>()

const { formatBytes } = useJsonStats()
</script>

<template>
  <footer class="flex items-center justify-between px-4 py-1.5 border-t border-border bg-bg-secondary text-xs font-mono">
    <!-- Left: Validation status -->
    <div class="flex items-center gap-2">
      <template v-if="!hasInput">
        <span class="w-2 h-2 rounded-full bg-border" />
        <span class="text-text-muted">Waiting for input</span>
      </template>
      <template v-else-if="validation.valid">
        <span class="w-2 h-2 rounded-full bg-success" />
        <span class="text-success">Valid JSON</span>
      </template>
      <template v-else>
        <span class="w-2 h-2 rounded-full bg-error" />
        <span class="text-error truncate max-w-[300px]">
          Invalid: {{ validation.friendlyMessage || validation.error }}
        </span>
      </template>
    </div>

    <!-- Center: Stats -->
    <div v-if="hasInput && validation.valid" class="text-text-muted hidden md:block">
      {{ stats.keys }} keys · {{ stats.values }} values · {{ stats.maxDepth }} levels deep
    </div>

    <!-- Right: Size -->
    <div v-if="hasInput" class="text-text-muted hidden sm:block">
      Size: {{ formatBytes(stats.rawSize) }}
      <template v-if="validation.valid">
        → {{ formatBytes(stats.minifiedSize) }}
      </template>
    </div>
  </footer>
</template>
