import type { ValidationResult, IndentOption, JsonValue } from '~~/shared/types/json'
import { mapJsonError } from '~/utils/errorMapper'
import { stripJsonComments } from '~/utils/stripJsonComments'

export function useJsonParser() {
  function parse(input: string): { data: JsonValue | null; error: ValidationResult | null } {
    if (!input.trim()) {
      return { data: null, error: null }
    }
    const cleaned = stripJsonComments(input)
    try {
      const data = JSON.parse(cleaned)
      return { data, error: null }
    } catch (e) {
      const mapped = mapJsonError(e, cleaned)
      return {
        data: null,
        error: {
          valid: false,
          error: mapped.message,
          line: mapped.line,
          column: mapped.column,
          friendlyMessage: mapped.message,
        },
      }
    }
  }

  function validate(input: string): ValidationResult {
    if (!input.trim()) {
      return { valid: true }
    }
    const cleaned = stripJsonComments(input)
    try {
      JSON.parse(cleaned)
      return { valid: true }
    } catch (e) {
      const mapped = mapJsonError(e, cleaned)
      return {
        valid: false,
        error: mapped.message,
        line: mapped.line,
        column: mapped.column,
        friendlyMessage: mapped.message,
      }
    }
  }

  function beautify(input: string, indent: IndentOption): string {
    const { data, error } = parse(input)
    if (error || data === null) return input
    const space = indent === 'tab' ? '\t' : parseInt(indent, 10)
    return JSON.stringify(data, null, space)
  }

  function minify(input: string): string {
    const { data, error } = parse(input)
    if (error || data === null) return input
    return JSON.stringify(data)
  }

  return { parse, validate, beautify, minify }
}
