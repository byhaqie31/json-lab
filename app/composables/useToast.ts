import type { ToastMessage } from '~~/shared/types/json'

const toasts = ref<ToastMessage[]>([])
let nextId = 0

export function useToast() {
  function show(text: string, duration = 2000) {
    const id = nextId++
    toasts.value.push({ id, text, duration })
    setTimeout(() => {
      toasts.value = toasts.value.filter((t) => t.id !== id)
    }, duration)
  }

  return { toasts: readonly(toasts), show }
}
