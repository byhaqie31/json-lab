<script setup lang="ts">
import type { JsonNodeType } from '~~/shared/types/json'
import type { FlatNode } from '~/composables/useJsonTree'

const props = defineProps<{
  node: FlatNode
  focused: boolean
}>()

defineEmits<{
  toggle: []
  copy: []
}>()

const valueClass: Record<JsonNodeType, string> = {
  string: 'text-type-string',
  number: 'text-type-number',
  boolean: 'text-type-boolean',
  null: 'text-type-null italic',
  object: 'text-text-tertiary',
  array: 'text-text-tertiary',
}

const displayValue = computed(() => {
  const { type, value, childCount } = props.node
  switch (type) {
    case 'string':
      return `"${String(value)}"`
    case 'number':
    case 'boolean':
      return String(value)
    case 'null':
      return 'null'
    case 'object':
      return `{ ${childCount} ${childCount === 1 ? 'key' : 'keys'} }`
    case 'array':
      return `[ ${childCount} ${childCount === 1 ? 'item' : 'items'} ]`
    default:
      return ''
  }
})
</script>

<template>
  <div
    role="treeitem"
    :aria-level="node.depth + 1"
    :aria-expanded="node.isExpandable ? node.isExpanded : undefined"
    :tabindex="focused ? 0 : -1"
    class="flex min-h-8 cursor-pointer items-center gap-1.5 px-2 transition-colors duration-150 ease-out hover:bg-accent-soft"
    :class="focused ? 'bg-accent-soft' : ''"
    :style="{ paddingInlineStart: `${node.depth * 14 + 8}px` }"
    @click="$emit('copy')"
  >
    <button
      v-if="node.isExpandable"
      type="button"
      tabindex="-1"
      class="grid size-5 shrink-0 place-items-center rounded text-text-tertiary transition-transform duration-200 ease-out hover:text-accent"
      :class="node.isExpanded ? 'rotate-90' : ''"
      :aria-label="node.isExpanded ? `Collapse ${node.key}` : `Expand ${node.key}`"
      @click.stop="$emit('toggle')"
    >
      <svg class="size-3" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M8 5v14l11-7z" />
      </svg>
    </button>
    <span v-else class="size-5 shrink-0" aria-hidden="true" />

    <span class="shrink-0 font-mono text-[13px] text-type-key">{{ node.key }}</span>
    <span class="shrink-0 font-mono text-[13px] text-text-tertiary">:</span>
    <span class="truncate font-mono text-[13px]" :class="valueClass[node.type]">
      {{ displayValue }}
    </span>
  </div>
</template>
