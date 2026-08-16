<script setup lang="ts">
/** `primary` is reserved for the single most important action per screen. */
withDefaults(
  defineProps<{
    variant?: 'primary' | 'ghost' | 'accent'
    type?: 'button' | 'submit'
    disabled?: boolean
  }>(),
  { variant: 'ghost', type: 'button', disabled: false },
)

const variantClass: Record<string, string> = {
  primary: 'bg-text text-bg border border-text hover:bg-text-secondary hover:border-text-secondary',
  ghost:
    'bg-transparent text-text-secondary border border-border-strong hover:text-text hover:bg-bg-elevated',
  accent: 'bg-accent text-white border border-accent hover:bg-accent-hover',
}
</script>

<template>
  <button
    :type="type"
    :disabled="disabled"
    class="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-[13px] font-medium transition-[background-color,border-color,color,transform] duration-150 ease-out active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100"
    :class="variantClass[variant]"
  >
    <slot />
  </button>
</template>
