<script setup lang="ts">
import type { JsonValue } from '~~/shared/types/json'

const props = defineProps<{
  data: JsonValue | null
}>()

const { flatten, allExpandableIds, defaultExpandedIds } = useJsonTree()
const { buildPath, buildBreadcrumb } = usePathFinder()
const { copy } = useClipboard()
const { show } = useToast()

const expanded = ref<Set<string>>(new Set())
const focusedIndex = ref(0)
const treeRef = ref<HTMLElement | null>(null)

// A new document gets a fresh expansion state; keeping the old one would
// leave paths expanded that no longer exist.
watch(
  () => props.data,
  (data) => {
    expanded.value = defaultExpandedIds(data)
    focusedIndex.value = 0
  },
  { immediate: true },
)

const rows = computed(() => flatten(props.data, expanded.value))

const focusedNode = computed(() => rows.value[focusedIndex.value] ?? null)

const breadcrumb = computed(() =>
  focusedNode.value ? buildBreadcrumb(focusedNode.value.path) : ['root'],
)

function setExpanded(id: string, open: boolean) {
  // Replaced, not mutated: an in-place `.add()` would not retrigger `rows`.
  const next = new Set(expanded.value)
  if (open) next.add(id)
  else next.delete(id)
  expanded.value = next
}

function toggle(id: string) {
  setExpanded(id, !expanded.value.has(id))
}

function expandAll() {
  expanded.value = allExpandableIds(props.data)
}

function collapseAll() {
  expanded.value = new Set()
  focusedIndex.value = 0
}

async function copyPath(index: number) {
  const node = rows.value[index]
  if (!node) return
  focusedIndex.value = index
  const path = buildPath(node.path)
  await copy(path)
  show(`Copied path: ${path}`)
}

function focusRow(index: number) {
  const clamped = Math.max(0, Math.min(rows.value.length - 1, index))
  focusedIndex.value = clamped
  nextTick(() => {
    const el = treeRef.value?.querySelectorAll<HTMLElement>('[role="treeitem"]')[clamped]
    el?.focus()
    el?.scrollIntoView({ block: 'nearest' })
  })
}

/**
 * Up/down move, right expands then descends, left collapses then ascends,
 * Home/End jump to the ends.
 */
function onKeydown(e: KeyboardEvent) {
  const node = focusedNode.value
  if (!node) return

  switch (e.key) {
    case 'ArrowDown':
      e.preventDefault()
      focusRow(focusedIndex.value + 1)
      break
    case 'ArrowUp':
      e.preventDefault()
      focusRow(focusedIndex.value - 1)
      break
    case 'ArrowRight':
      e.preventDefault()
      if (node.isExpandable && !node.isExpanded) setExpanded(node.id, true)
      else if (node.isExpandable) focusRow(focusedIndex.value + 1)
      break
    case 'ArrowLeft':
      e.preventDefault()
      if (node.isExpandable && node.isExpanded) {
        setExpanded(node.id, false)
      } else {
        // Move to the parent: the nearest row above with a smaller depth.
        for (let i = focusedIndex.value - 1; i >= 0; i--) {
          const candidate = rows.value[i]
          if (candidate && candidate.depth < node.depth) {
            focusRow(i)
            break
          }
        }
      }
      break
    case 'Home':
      e.preventDefault()
      focusRow(0)
      break
    case 'End':
      e.preventDefault()
      focusRow(rows.value.length - 1)
      break
    case 'Enter':
    case ' ':
      e.preventDefault()
      void copyPath(focusedIndex.value)
      break
  }
}
</script>

<template>
  <div class="flex h-full flex-col">
    <!-- Breadcrumb -->
    <p
      class="flex min-h-8 items-center gap-1 overflow-x-auto border-b border-border px-3 font-mono text-[11px] text-text-tertiary sm:px-4"
    >
      <template v-for="(crumb, i) in breadcrumb" :key="i">
        <span v-if="i > 0" aria-hidden="true" class="text-border-strong">/</span>
        <span :class="i === breadcrumb.length - 1 ? 'text-accent' : ''">{{ crumb }}</span>
      </template>
    </p>

    <!-- Controls -->
    <div class="flex items-center gap-2 border-b border-border px-3 py-1.5 sm:px-4">
      <button
        type="button"
        class="min-h-11 rounded-lg px-2 text-xs font-medium text-text-secondary transition-colors duration-150 ease-out hover:text-accent sm:min-h-9"
        @click="expandAll"
      >
        Expand all
      </button>
      <button
        type="button"
        class="min-h-11 rounded-lg px-2 text-xs font-medium text-text-secondary transition-colors duration-150 ease-out hover:text-accent sm:min-h-9"
        @click="collapseAll"
      >
        Collapse all
      </button>
      <p class="tabular ml-auto text-[11px] text-text-tertiary">{{ rows.length }} rows</p>
    </div>

    <!-- Tree -->
    <div
      v-if="rows.length"
      ref="treeRef"
      role="tree"
      aria-label="JSON structure"
      class="min-h-0 flex-1 overflow-auto py-1"
      @keydown="onKeydown"
    >
      <TreeRow
        v-for="(node, i) in rows"
        :key="node.id"
        :node="node"
        :focused="i === focusedIndex"
        @toggle="toggle(node.id)"
        @copy="copyPath(i)"
      />
    </div>
    <p
      v-else
      class="flex flex-1 items-center justify-center px-6 text-center text-[13px] text-text-tertiary"
    >
      Paste valid JSON to explore it as a tree.
    </p>
  </div>
</template>
