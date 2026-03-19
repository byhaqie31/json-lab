<script setup lang="ts">
import type { JsonValue, JsonNodeType } from '~~/shared/types/json'

const props = defineProps<{
  nodeKey: string
  value: JsonValue
  path: (string | number)[]
  depth: number
  defaultExpanded?: boolean
}>()

const emit = defineEmits<{
  clickPath: [path: (string | number)[]]
  hoverPath: [path: (string | number)[] | null]
}>()

const expanded = ref(props.defaultExpanded ?? props.depth < 2)

const nodeType = computed<JsonNodeType>(() => {
  if (props.value === null) return 'null'
  if (Array.isArray(props.value)) return 'array'
  return typeof props.value as JsonNodeType
})

const isExpandable = computed(() => nodeType.value === 'object' || nodeType.value === 'array')

const childEntries = computed(() => {
  if (nodeType.value === 'array') {
    return (props.value as JsonValue[]).map((v, i) => ({
      key: String(i),
      value: v,
      path: [...props.path, i],
    }))
  }
  if (nodeType.value === 'object' && props.value !== null) {
    return Object.entries(props.value as Record<string, JsonValue>).map(([k, v]) => ({
      key: k,
      value: v,
      path: [...props.path, k],
    }))
  }
  return []
})

const childCount = computed(() => childEntries.value.length)

const typeBadge = computed(() => {
  const map: Record<JsonNodeType, string> = {
    string: 'str',
    number: 'num',
    boolean: 'bool',
    null: 'null',
    object: 'obj',
    array: 'arr',
  }
  return map[nodeType.value]
})

const typeColor = computed(() => {
  const map: Record<JsonNodeType, string> = {
    string: 'text-type-string',
    number: 'text-type-number',
    boolean: 'text-type-boolean',
    null: 'text-type-null italic',
    object: 'text-text-secondary',
    array: 'text-text-secondary',
  }
  return map[nodeType.value]
})

const badgeBg = computed(() => {
  const map: Record<JsonNodeType, string> = {
    string: 'bg-type-string/10 text-type-string',
    number: 'bg-type-number/10 text-type-number',
    boolean: 'bg-type-boolean/10 text-type-boolean',
    null: 'bg-type-null/10 text-type-null',
    object: 'bg-text-muted/10 text-text-muted',
    array: 'bg-text-muted/10 text-text-muted',
  }
  return map[nodeType.value]
})

const displayValue = computed(() => {
  switch (nodeType.value) {
    case 'string':
      return `"${props.value}"`
    case 'number':
    case 'boolean':
      return String(props.value)
    case 'null':
      return 'null'
    case 'object':
      return `{ ${childCount.value} key${childCount.value !== 1 ? 's' : ''} }`
    case 'array':
      return `[ ${childCount.value} item${childCount.value !== 1 ? 's' : ''} ]`
    default:
      return ''
  }
})

function toggle() {
  if (isExpandable.value) {
    expanded.value = !expanded.value
  }
}

function handleClick() {
  emit('clickPath', props.path)
}

function handleHover(hovering: boolean) {
  emit('hoverPath', hovering ? props.path : null)
}

function setExpandAll(expand: boolean) {
  expanded.value = expand
  // Children will pick up via prop change if needed
}

defineExpose({ setExpandAll })
</script>

<template>
  <div>
    <div
      class="flex items-center gap-1 px-2 py-0.5 rounded cursor-pointer hover:bg-accent/5 group transition-colors duration-150"
      :style="{ paddingLeft: `${depth * 16 + 8}px` }"
      @click="handleClick"
      @mouseenter="handleHover(true)"
      @mouseleave="handleHover(false)"
    >
      <!-- Expand/collapse arrow -->
      <button
        v-if="isExpandable"
        class="w-4 h-4 flex items-center justify-center shrink-0 text-text-muted hover:text-accent transition-transform duration-200"
        :class="{ 'rotate-90': expanded }"
        @click.stop="toggle"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
          <path d="M8 5v14l11-7z" />
        </svg>
      </button>
      <span v-else class="w-4 shrink-0" />

      <!-- Key -->
      <span class="text-accent font-mono text-sm">{{ nodeKey }}</span>
      <span class="text-text-muted font-mono text-sm">:</span>

      <!-- Value -->
      <span :class="[typeColor, 'font-mono text-sm truncate']">{{ displayValue }}</span>

      <!-- Type badge -->
      <span :class="[badgeBg, 'text-[10px] px-1.5 py-0 rounded-full font-mono ml-1 shrink-0']">
        {{ typeBadge }}
      </span>
    </div>

    <!-- Children -->
    <Transition
      enter-active-class="transition-all duration-200 ease-out overflow-hidden"
      leave-active-class="transition-all duration-200 ease-in overflow-hidden"
      enter-from-class="opacity-0 max-h-0"
      enter-to-class="opacity-100 max-h-[10000px]"
      leave-from-class="opacity-100 max-h-[10000px]"
      leave-to-class="opacity-0 max-h-0"
    >
      <div v-if="expanded && isExpandable" class="border-l border-border/50" :style="{ marginLeft: `${depth * 16 + 16}px` }">
        <TreeNode
          v-for="child in childEntries"
          :key="child.key"
          :node-key="child.key"
          :value="child.value"
          :path="child.path"
          :depth="depth + 1"
          :default-expanded="depth < 1"
          @click-path="(p) => emit('clickPath', p)"
          @hover-path="(p) => emit('hoverPath', p)"
        />
      </div>
    </Transition>
  </div>
</template>
