<script setup lang="ts">
const props = defineProps<{
  content: string
}>()

const lineNumbers = computed(() => {
  if (!props.content) return []
  return Array.from({ length: props.content.split('\n').length }, (_, i) => i + 1)
})
</script>

<template>
  <div class="h-full overflow-auto flex">
    <div
      v-if="content"
      class="py-3 pl-2 pr-3 text-right text-text-muted font-mono text-sm select-none border-r border-border bg-bg-primary shrink-0 leading-[1.625]"
      style="min-width: 3rem"
    >
      <div v-for="n in lineNumbers" :key="n">{{ n }}</div>
    </div>
    <pre
      v-if="content"
      class="flex-1 p-3 font-mono text-sm text-text-primary whitespace-pre overflow-auto leading-[1.625]"
    >{{ content }}</pre>
    <div v-else class="flex-1 flex items-center justify-center text-text-muted font-mono text-sm">
      Paste JSON on the left and click Beautify
    </div>
  </div>
</template>
