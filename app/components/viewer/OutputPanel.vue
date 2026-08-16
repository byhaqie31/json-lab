<script setup lang="ts">
import type { JsonValue, IndentOption, OutputTab } from '~~/shared/types/json'
import type { ConversionDirection } from '~~/shared/types/convert'

const props = defineProps<{
  formatted: string
  minified: string
  data: JsonValue | null
  source: string
  indent: IndentOption
}>()

const activeTab = defineModel<OutputTab>('activeTab', { default: 'formatted' })
const direction = defineModel<ConversionDirection>('direction', { default: 'json-to-yaml' })

const { copy } = useClipboard()
const { show } = useToast()

const tabs: readonly { id: OutputTab; label: string }[] = [
  { id: 'formatted', label: 'Formatted' },
  { id: 'tree', label: 'Tree' },
  { id: 'minified', label: 'Minified' },
  { id: 'convert', label: 'Convert' },
]

const copyable = computed(() => {
  if (activeTab.value === 'formatted') return props.formatted
  if (activeTab.value === 'minified') return props.minified
  return ''
})

async function copyToClipboard() {
  if (!copyable.value) return
  await copy(copyable.value)
  show('Copied to clipboard')
}
</script>

<template>
  <section class="flex h-full flex-col" aria-label="Output">
    <!-- Tabs. Scroll horizontally rather than wrap: a wrapped tab strip
         changes the panel height as you switch, which reads as a jump. -->
    <div class="flex items-center gap-2 border-b border-border bg-bg-secondary pr-2 sm:pr-3">
      <div role="tablist" aria-label="Output view" class="flex min-w-0 flex-1 overflow-x-auto">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          type="button"
          role="tab"
          :aria-selected="activeTab === tab.id"
          class="min-h-11 shrink-0 border-b-2 px-3 text-[13px] font-medium transition-colors duration-150 ease-out sm:px-4"
          :class="
            activeTab === tab.id
              ? 'border-accent text-accent'
              : 'border-transparent text-text-tertiary hover:text-text'
          "
          @click="activeTab = tab.id"
        >
          {{ tab.label }}
        </button>
      </div>

      <AppButton
        v-if="activeTab === 'formatted' || activeTab === 'minified'"
        @click="copyToClipboard"
      >
        Copy
      </AppButton>
    </div>

    <div class="min-h-0 flex-1 overflow-hidden bg-bg-sunken">
      <FormattedView v-if="activeTab === 'formatted'" :content="formatted" />
      <TreeView v-else-if="activeTab === 'tree'" :data="data" />
      <MinifiedView v-else-if="activeTab === 'minified'" :content="minified" />
      <ConvertView v-else v-model:direction="direction" :source="source" :indent="indent" />
    </div>
  </section>
</template>
