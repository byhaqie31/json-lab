const STORAGE_KEY = 'jsonlab:theme'

// Module scope: one theme for the whole app, shared by every caller.
const isDark = ref(true)
let initialised = false

function applyToDocument() {
  if (!import.meta.client) return
  const root = document.documentElement
  root.classList.toggle('dark', isDark.value)
  root.classList.toggle('light', !isDark.value)
  root.style.colorScheme = isDark.value ? 'dark' : 'light'
}

export function useTheme() {
  /**
   * Resolve the starting theme once: an explicit past choice wins,
   * otherwise follow the operating system.
   */
  if (import.meta.client && !initialised) {
    initialised = true

    let stored: string | null = null
    try {
      stored = localStorage.getItem(STORAGE_KEY)
    } catch {
      // Private browsing can throw on access; fall through to the OS value.
    }

    isDark.value =
      stored === 'dark' || stored === 'light'
        ? stored === 'dark'
        : window.matchMedia('(prefers-color-scheme: dark)').matches

    applyToDocument()
  }

  function toggle() {
    isDark.value = !isDark.value
    applyToDocument()
    try {
      localStorage.setItem(STORAGE_KEY, isDark.value ? 'dark' : 'light')
    } catch {
      // Preference simply will not persist; the session still works.
    }
  }

  return { isDark: readonly(isDark), toggle }
}
