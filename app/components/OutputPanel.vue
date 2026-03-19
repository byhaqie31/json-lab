<script setup lang="ts">
import type { JsonValue } from '~~/shared/types/json'

const props = defineProps<{
  formatted: string
  minified: string
  data: JsonValue | null
}>()

const { copy } = useClipboard()
const { show } = useToast()

const activeTab = ref<'formatted' | 'tree' | 'minified'>('formatted')

const tabs = [
  { id: 'formatted' as const, label: 'Formatted' },
  { id: 'tree' as const, label: 'Tree View' },
  { id: 'minified' as const, label: 'Minified' },
]

const copyContent = computed(() => {
  if (activeTab.value === 'formatted') return props.formatted
  if (activeTab.value === 'minified') return props.minified
  return props.formatted
})

async function copyToClipboard() {
  if (!copyContent.value) return
  await copy(copyContent.value)
  show('Copied to clipboard')
}
</script>

<template>
  <div class="flex flex-col h-full">
    <!-- Tab bar -->
    <div class="flex items-center border-b border-border bg-bg-secondary">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        class="px-4 py-2 font-mono text-sm transition-all duration-200 border-b-2"
        :class="
          activeTab === tab.id
            ? 'text-accent border-accent'
            : 'text-text-muted border-transparent hover:text-text-secondary hover:border-border'
        "
        @click="activeTab = tab.id"
      >
        {{ tab.label }}
      </button>

      <button
        class="ml-auto mr-3 border border-border text-text-muted hover:text-accent hover:border-accent/30 rounded px-2.5 py-1 font-mono text-xs transition-all duration-300"
        @click="copyToClipboard"
      >
        Copy
      </button>
    </div>

    <!-- Content -->
    <div class="flex-1 overflow-hidden bg-bg-input">
      <FormattedView v-if="activeTab === 'formatted'" :content="formatted" />
      <TreeView v-else-if="activeTab === 'tree'" :data="data" />
      <MinifiedView v-else :content="minified" />
    </div>
  </div>
</template>
