<script setup lang="ts">
import type { IndentOption } from '~~/shared/types/json'
import type { ConversionDirection } from '~~/shared/types/convert'

const props = defineProps<{
  source: string
  indent: IndentOption
}>()

const direction = defineModel<ConversionDirection>('direction', { default: 'json-to-yaml' })

const { jsonToYaml, yamlToJson } = useYamlConverter()
const { copy } = useClipboard()
const { show } = useToast()

const directions: readonly { label: string; value: ConversionDirection }[] = [
  { label: 'JSON → YAML', value: 'json-to-yaml' },
  { label: 'YAML → JSON', value: 'yaml-to-json' },
]

const result = computed(() =>
  direction.value === 'json-to-yaml'
    ? jsonToYaml(props.source, props.indent)
    : yamlToJson(props.source, props.indent),
)

const targetLabel = computed(() => (direction.value === 'json-to-yaml' ? 'YAML' : 'JSON'))
const sourceLabel = computed(() => (direction.value === 'json-to-yaml' ? 'JSON' : 'YAML'))
const targetLanguage = computed<'json' | 'yaml'>(() =>
  direction.value === 'json-to-yaml' ? 'yaml' : 'json',
)

async function copyOutput() {
  if (!result.value.output) return
  await copy(result.value.output)
  show(`Copied ${targetLabel.value} to clipboard`)
}
</script>

<template>
  <div class="flex h-full flex-col">
    <!-- Direction + copy -->
    <div class="flex flex-wrap items-center gap-2 border-b border-border px-3 py-2 sm:px-4">
      <PillGroup v-model="direction" :options="directions" label="Conversion direction" />
      <AppButton class="ml-auto" @click="copyOutput">Copy {{ targetLabel }}</AppButton>
    </div>

    <!-- Error -->
    <div
      v-if="result.error"
      role="alert"
      class="border-b border-danger/40 bg-danger/10 px-3 py-2 font-mono text-xs text-danger sm:px-4"
    >
      {{ result.error.friendlyMessage || result.error.error }}
    </div>

    <!-- Anchors, comments and multi-document streams have no JSON
         equivalent. Report what was lost rather than dropping it silently. -->
    <ul
      v-if="result.notices.length"
      class="divide-y divide-border border-b border-border"
      aria-label="Conversion notices"
    >
      <li
        v-for="notice in result.notices"
        :key="notice.kind"
        class="flex items-start gap-2 bg-warning/5 px-3 py-2 sm:px-4"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="mt-0.5 size-3.5 shrink-0 text-warning"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path
            d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"
          />
          <line x1="12" y1="9" x2="12" y2="13" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
        <span class="text-[11px] leading-relaxed text-text-secondary">{{ notice.message }}</span>
      </li>
    </ul>

    <!-- Output -->
    <div class="min-h-0 flex-1 overflow-auto bg-bg-sunken">
      <CodeBlock v-if="result.output" :content="result.output" :language="targetLanguage" />
      <p
        v-else-if="!result.error"
        class="flex h-full items-center justify-center px-6 text-center text-[13px] text-text-tertiary"
      >
        Paste {{ sourceLabel }} on the left to see it as {{ targetLabel }}.
      </p>
    </div>
  </div>
</template>
