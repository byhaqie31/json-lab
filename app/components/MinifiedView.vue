<script setup lang="ts">
defineProps<{
  content: string
}>()
</script>

<template>
  <div class="h-full overflow-auto">
    <pre
      v-if="content"
      class="p-3 font-mono text-sm text-text-primary whitespace-pre-wrap break-all"
    >{{ content }}</pre>
    <div v-else class="h-full flex items-center justify-center text-text-muted font-mono text-sm">
      Paste JSON on the left and click Minify
    </div>
  </div>
</template>
