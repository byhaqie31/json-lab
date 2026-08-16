<script setup lang="ts" generic="T extends string">
/**
 * A radiogroup with a roving tabindex: one Tab stop for the group, arrow
 * keys to move within it. Replacing a native <select> means reimplementing
 * that keyboard contract by hand.
 *
 * The pill sizing in the design system lands around 30px tall, under the
 * 44px touch minimum. The minimum wins on coarse pointers; the compact
 * size applies where a precise pointer makes it safe.
 */
const props = defineProps<{
  options: readonly { label: string; value: T }[]
  label: string
}>()

const model = defineModel<T>({ required: true })

const buttons = ref<HTMLButtonElement[]>([])

function select(value: T) {
  model.value = value
}

function move(delta: number, index: number) {
  const next = (index + delta + props.options.length) % props.options.length
  const option = props.options[next]
  if (!option) return
  model.value = option.value
  buttons.value[next]?.focus()
}

function onKeydown(e: KeyboardEvent, index: number) {
  switch (e.key) {
    case 'ArrowRight':
    case 'ArrowDown':
      e.preventDefault()
      move(1, index)
      break
    case 'ArrowLeft':
    case 'ArrowUp':
      e.preventDefault()
      move(-1, index)
      break
    case 'Home':
      e.preventDefault()
      move(-index, index)
      break
    case 'End':
      e.preventDefault()
      move(props.options.length - 1 - index, index)
      break
  }
}
</script>

<template>
  <div role="radiogroup" :aria-label="label" class="flex flex-wrap items-center gap-1.5">
    <button
      v-for="(option, i) in options"
      :key="option.value"
      ref="buttons"
      type="button"
      role="radio"
      :aria-checked="model === option.value"
      :tabindex="model === option.value ? 0 : -1"
      class="min-h-11 rounded-full border px-3 py-1.5 text-xs font-medium transition-[background-color,border-color,color] duration-150 ease-out sm:min-h-9"
      :class="
        model === option.value
          ? 'border-accent bg-accent-soft text-accent'
          : 'border-border text-text-secondary hover:border-border-strong hover:text-text'
      "
      @click="select(option.value)"
      @keydown="onKeydown($event, i)"
    >
      {{ option.label }}
    </button>
  </div>
</template>
