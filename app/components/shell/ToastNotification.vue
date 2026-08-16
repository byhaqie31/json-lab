<script setup lang="ts">
const { toasts } = useToast()
</script>

<template>
  <!-- aria-live belongs on the container, which exists from first paint.
       On the toast itself it would be inserted too late to announce. -->
  <div
    class="pointer-events-none fixed inset-x-3 bottom-3 z-50 flex flex-col items-end gap-2 sm:inset-x-auto sm:right-4 sm:bottom-4"
    role="status"
    aria-live="polite"
    aria-atomic="false"
  >
    <TransitionGroup
      enter-active-class="transition-[opacity,transform] duration-300 ease-out"
      leave-active-class="transition-[opacity,transform] duration-200 ease-out"
      enter-from-class="opacity-0 translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 translate-y-1"
    >
      <p
        v-for="toast in toasts"
        :key="toast.id"
        class="pointer-events-auto max-w-full rounded-lg border border-border bg-bg-elevated px-4 py-2.5 text-[13px] text-text shadow-lg sm:max-w-sm"
      >
        {{ toast.text }}
      </p>
    </TransitionGroup>
  </div>
</template>
