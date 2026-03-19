import type { JsonStats, JsonValue } from '~~/shared/types/json'

export function useJsonStats() {
  function calculate(input: string, data: JsonValue | null): JsonStats {
    const rawSize = new Blob([input]).size
    const minifiedSize = data !== null ? new Blob([JSON.stringify(data)]).size : rawSize

    let keys = 0
    let values = 0
    let maxDepth = 0

    function walk(val: JsonValue, depth: number) {
      if (depth > maxDepth) maxDepth = depth

      if (val !== null && typeof val === 'object') {
        if (Array.isArray(val)) {
          for (const item of val) {
            values++
            walk(item, depth + 1)
          }
        } else {
          for (const [, v] of Object.entries(val)) {
            keys++
            values++
            walk(v, depth + 1)
          }
        }
      }
    }

    if (data !== null) {
      walk(data, 0)
    }

    return { keys, values, maxDepth, rawSize, minifiedSize }
  }

  function formatBytes(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`
    return `${(bytes / 1024).toFixed(1)} KB`
  }

  return { calculate, formatBytes }
}
