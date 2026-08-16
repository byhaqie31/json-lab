import type { ValidationResult } from './json'

export type ConversionDirection = 'json-to-yaml' | 'yaml-to-json'

/**
 * A non-fatal fact about a conversion that the user needs to know.
 *
 * Conversion between JSON and YAML is not symmetrical: YAML can express
 * things JSON has no way to represent. Rather than silently discarding
 * them, every lossy transformation raises a notice.
 */
export interface ConversionNotice {
  kind:
    | 'comments-dropped'
    | 'anchors-expanded'
    | 'multi-document'
    | 'non-string-keys'
    | 'tab-indent-unsupported'
    | 'duplicate-keys'
  message: string
}

export interface ConversionResult {
  output: string
  error: ValidationResult | null
  notices: ConversionNotice[]
}
