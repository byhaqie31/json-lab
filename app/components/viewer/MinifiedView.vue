<script setup lang="ts">
defineProps<{
  content: string
}>()
</script>

<template>
  <CodeBlock v-if="content" :content="content" language="json" wrap />
  <p
    v-else
    class="flex h-full items-center justify-center px-6 text-center text-[13px] text-text-tertiary"
  >
    Paste JSON on the left, then choose Minify.
  </p>
</template>
