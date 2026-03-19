<script setup lang="ts">
const { toasts } = useToast()
</script>

<template>
  <div class="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
    <TransitionGroup
      enter-active-class="transition-all duration-300 ease-out"
      leave-active-class="transition-all duration-300 ease-in"
      enter-from-class="opacity-0 translate-x-8"
      enter-to-class="opacity-100 translate-x-0"
      leave-from-class="opacity-100 translate-x-0"
      leave-to-class="opacity-0 translate-x-8"
    >
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="bg-bg-secondary border border-accent/30 rounded-md px-4 py-2.5 font-mono text-sm text-text-primary shadow-lg max-w-sm"
      >
        {{ toast.text }}
      </div>
    </TransitionGroup>
  </div>
</template>
