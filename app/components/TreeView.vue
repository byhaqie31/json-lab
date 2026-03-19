<script setup lang="ts">
import type { JsonValue } from '~~/shared/types/json'

const props = defineProps<{
  data: JsonValue | null
}>()

const { buildPath, buildBreadcrumb } = usePathFinder()
const { copy } = useClipboard()
const { show } = useToast()

const hoveredPath = ref<(string | number)[] | null>(null)
const expandAll = ref<boolean | null>(null)

const breadcrumb = computed(() => {
  if (!hoveredPath.value) return ['root']
  return buildBreadcrumb(hoveredPath.value)
})

const rootEntries = computed(() => {
  if (props.data === null || props.data === undefined) return []
  if (Array.isArray(props.data)) {
    return props.data.map((v, i) => ({
      key: String(i),
      value: v,
      path: [i] as (string | number)[],
    }))
  }
  if (typeof props.data === 'object') {
    return Object.entries(props.data).map(([k, v]) => ({
      key: k,
      value: v,
      path: [k] as (string | number)[],
    }))
  }
  // Primitive root value
  return [{ key: 'root', value: props.data, path: [] as (string | number)[] }]
})

async function handleClickPath(path: (string | number)[]) {
  const pathStr = buildPath(path)
  await copy(pathStr)
  show(`Copied: ${pathStr}`)
}

function handleHoverPath(path: (string | number)[] | null) {
  hoveredPath.value = path
}

function doExpandAll() {
  expandAll.value = true
  nextTick(() => { expandAll.value = null })
}

function doCollapseAll() {
  expandAll.value = false
  nextTick(() => { expandAll.value = null })
}
</script>

<template>
  <div class="flex flex-col h-full">
    <!-- Breadcrumb bar -->
    <div class="px-3 py-1.5 border-b border-border bg-bg-primary font-mono text-xs text-text-muted flex items-center gap-1 min-h-[28px]">
      <template v-for="(crumb, i) in breadcrumb" :key="i">
        <span v-if="i > 0" class="text-border">&gt;</span>
        <span :class="i === breadcrumb.length - 1 ? 'text-accent' : ''">{{ crumb }}</span>
      </template>
    </div>

    <!-- Controls -->
    <div class="flex items-center gap-2 px-3 py-1.5 border-b border-border">
      <button
        class="text-xs font-mono text-text-muted hover:text-accent transition-colors duration-200"
        @click="doExpandAll"
      >
        Expand All
      </button>
      <span class="text-border">|</span>
      <button
        class="text-xs font-mono text-text-muted hover:text-accent transition-colors duration-200"
        @click="doCollapseAll"
      >
        Collapse All
      </button>
    </div>

    <!-- Tree -->
    <div v-if="data !== null && data !== undefined" class="flex-1 overflow-auto py-2">
      <TreeNode
        v-for="entry in rootEntries"
        :key="entry.key"
        :node-key="entry.key"
        :value="entry.value"
        :path="entry.path"
        :depth="0"
        :default-expanded="true"
        @click-path="handleClickPath"
        @hover-path="handleHoverPath"
      />
    </div>
    <div v-else class="flex-1 flex items-center justify-center text-text-muted font-mono text-sm">
      Paste valid JSON to see the tree view
    </div>
  </div>
</template>
