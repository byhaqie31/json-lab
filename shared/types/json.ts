export type JsonPrimitive = string | number | boolean | null

export type JsonValue = JsonPrimitive | JsonObject | JsonArray

export interface JsonObject {
  [key: string]: JsonValue
}

export type JsonArray = JsonValue[]

export type JsonNodeType = 'string' | 'number' | 'boolean' | 'null' | 'object' | 'array'

export interface TreeNodeData {
  key: string
  value: JsonValue
  type: JsonNodeType
  path: string
  depth: number
  childCount?: number
}

export interface JsonStats {
  keys: number
  values: number
  maxDepth: number
  rawSize: number
  minifiedSize: number
}

export interface ValidationResult {
  valid: boolean
  error?: string
  line?: number
  column?: number
  friendlyMessage?: string
}

export interface ToastMessage {
  id: number
  text: string
  duration?: number
}

export type IndentOption = '2' | '3' | '4' | 'tab'

export type OutputTab = 'formatted' | 'tree' | 'minified' | 'convert'
