import type { JsonValue, JsonNodeType } from '~~/shared/types/json'

export interface FlatNode {
  /** Stable identity derived from the path — also the expansion key. */
  id: string
  key: string
  value: JsonValue
  type: JsonNodeType
  path: (string | number)[]
  depth: number
  isExpandable: boolean
  isExpanded: boolean
  childCount: number
}

export function nodeTypeOf(value: JsonValue): JsonNodeType {
  if (value === null) return 'null'
  if (Array.isArray(value)) return 'array'
  const t = typeof value
  if (t === 'object') return 'object'
  return t as JsonNodeType
}

export function pathId(path: (string | number)[]): string {
  return JSON.stringify(path)
}

function childrenOf(value: JsonValue): { key: string; value: JsonValue }[] {
  if (Array.isArray(value)) {
    return value.map((v, i) => ({ key: String(i), value: v }))
  }
  if (value !== null && typeof value === 'object') {
    return Object.entries(value).map(([key, v]) => ({ key, value: v }))
  }
  return []
}

export function useJsonTree() {
  /**
   * The *visible* rows of the tree, as a flat list.
   *
   * Flat rather than recursive because it makes arrow-key navigation an
   * index step instead of a tree walk, and because a collapsed subtree
   * then costs nothing to render.
   *
   * Iterative, so a pathologically deep document cannot blow the stack.
   */
  function flatten(data: JsonValue | null, expanded: Set<string>): FlatNode[] {
    if (data === null || data === undefined) return []

    const roots = childrenOf(data)
    const rows: FlatNode[] = []

    // Primitive at the root has no children of its own to list.
    const seed =
      roots.length > 0 || (data !== null && typeof data === 'object')
        ? roots.map((c) => ({ ...c, path: [c.key] as (string | number)[], depth: 0 }))
        : [{ key: 'root', value: data, path: [] as (string | number)[], depth: 0 }]

    // Reverse so that popping yields document order.
    const stack = [...seed].reverse()

    while (stack.length > 0) {
      const item = stack.pop()
      if (!item) break

      const type = nodeTypeOf(item.value)
      const kids = childrenOf(item.value)
      const isExpandable = type === 'object' || type === 'array'
      const id = pathId(item.path)
      const isExpanded = isExpandable && expanded.has(id)

      rows.push({
        id,
        key: item.key,
        value: item.value,
        type,
        path: item.path,
        depth: item.depth,
        isExpandable,
        isExpanded,
        childCount: kids.length,
      })

      if (isExpanded) {
        for (let i = kids.length - 1; i >= 0; i--) {
          const kid = kids[i]
          if (!kid) continue
          // Array indices stay numeric in the path so the path builder can
          // emit `a[0]` rather than `a."0"`.
          const segment: string | number = Array.isArray(item.value) ? Number(kid.key) : kid.key
          stack.push({
            key: kid.key,
            value: kid.value,
            path: [...item.path, segment],
            depth: item.depth + 1,
          })
        }
      }
    }

    return rows
  }

  /** Every expandable path in the document — used by "Expand all". */
  function allExpandableIds(data: JsonValue | null): Set<string> {
    const ids = new Set<string>()
    if (data === null || data === undefined) return ids

    const stack: { value: JsonValue; path: (string | number)[] }[] = childrenOf(data).map((c) => ({
      value: c.value,
      path: [c.key],
    }))

    while (stack.length > 0) {
      const item = stack.pop()
      if (!item) break
      const type = nodeTypeOf(item.value)
      if (type !== 'object' && type !== 'array') continue

      ids.add(pathId(item.path))
      for (const kid of childrenOf(item.value)) {
        const segment: string | number = Array.isArray(item.value) ? Number(kid.key) : kid.key
        stack.push({ value: kid.value, path: [...item.path, segment] })
      }
    }

    return ids
  }

  /** Paths expanded by default: the first level only. */
  function defaultExpandedIds(data: JsonValue | null): Set<string> {
    const ids = new Set<string>()
    if (data === null || data === undefined) return ids
    for (const child of childrenOf(data)) {
      const type = nodeTypeOf(child.value)
      if (type === 'object' || type === 'array') {
        const segment: string | number = Array.isArray(data) ? Number(child.key) : child.key
        ids.add(pathId([segment]))
      }
    }
    return ids
  }

  return { flatten, allExpandableIds, defaultExpandedIds }
}
