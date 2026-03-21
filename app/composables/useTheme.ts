const isDark = ref(true)

export function useTheme() {
  function toggle() {
    isDark.value = !isDark.value
    apply()
  }

  function apply() {
    if (import.meta.client) {
      document.documentElement.classList.toggle('dark', isDark.value)
      document.documentElement.classList.toggle('light', !isDark.value)
    }
  }

  // Initialize on first call client-side
  if (import.meta.client) {
    apply()
  }

  return { isDark: readonly(isDark), toggle }
}
