import {
  parseAllDocuments,
  stringify as yamlStringify,
  visit,
  isAlias,
  isScalar,
  type Document,
} from 'yaml'
import type { IndentOption, JsonValue, ValidationResult } from '~~/shared/types/json'
import type { ConversionNotice, ConversionResult } from '~~/shared/types/convert'
import { stripJsonComments } from '~/utils/stripJsonComments'
import { mapJsonError } from '~/utils/errorMapper'

/**
 * YAML forbids tab characters for indentation (YAML 1.2 §6.1). The app's
 * shared IndentOption allows 'tab' because JSON permits it, so on the YAML
 * side we substitute two spaces and tell the user rather than emitting a
 * document that will not parse.
 */
const YAML_TAB_FALLBACK = 2

function yamlIndentWidth(indent: IndentOption): number {
  return indent === 'tab' ? YAML_TAB_FALLBACK : Number.parseInt(indent, 10)
}

function jsonIndent(indent: IndentOption): string | number {
  return indent === 'tab' ? '\t' : Number.parseInt(indent, 10)
}

/** Turn a YAML parse failure into the same shape the JSON side returns. */
function yamlErrorToValidation(doc: Document.Parsed): ValidationResult | null {
  const first = doc.errors[0]
  if (!first) return null

  // `linePos` is [start, end]; both are 1-based, which matches the JSON side.
  const start = first.linePos?.[0]
  const message = first.message.replace(/\s+at line \d+, column \d+:?[\s\S]*$/, '').trim()

  return {
    valid: false,
    error: message,
    line: start?.line ?? 1,
    column: start?.col ?? 1,
    friendlyMessage: start ? `${message} (line ${start.line}, column ${start.col})` : message,
  }
}

/**
 * Walk a parsed YAML document looking for constructs that cannot survive a
 * trip through JSON. This is deliberately reported rather than fixed — the
 * user decides whether the loss is acceptable.
 */
function collectLossNotices(doc: Document.Parsed): ConversionNotice[] {
  const notices: ConversionNotice[] = []

  let hasComments = Boolean(doc.comment || doc.commentBefore)
  let hasAnchors = false
  let hasAliases = false
  let hasNonStringKeys = false

  visit(doc, {
    Node(_key, node) {
      if (node.comment || node.commentBefore) hasComments = true
      if (isAlias(node)) hasAliases = true
      if ('anchor' in node && node.anchor) hasAnchors = true
    },
    Pair(_key, pair) {
      const k = pair.key
      if (isScalar(k) && typeof k.value !== 'string') hasNonStringKeys = true
    },
  })

  if (hasComments) {
    notices.push({
      kind: 'comments-dropped',
      message: 'YAML comments were removed — JSON has no comment syntax.',
    })
  }

  if (hasAnchors || hasAliases) {
    notices.push({
      kind: 'anchors-expanded',
      message:
        'Anchors and aliases were expanded into full copies. JSON cannot express shared references.',
    })
  }

  if (hasNonStringKeys) {
    notices.push({
      kind: 'non-string-keys',
      message:
        'Non-string mapping keys were coerced to strings — JSON object keys are always strings.',
    })
  }

  // The parser reports recoverable problems (duplicate keys, for example)
  // as warnings rather than errors.
  if (doc.warnings.length > 0) {
    notices.push({
      kind: 'duplicate-keys',
      message: doc.warnings[0]?.message ?? 'The YAML parser reported a warning.',
    })
  }

  return notices
}

export function useYamlConverter() {
  function yamlToJson(input: string, indent: IndentOption): ConversionResult {
    if (!input.trim()) {
      return { output: '', error: null, notices: [] }
    }

    const docs = parseAllDocuments(input)
    const doc = docs[0]

    if (!doc) {
      return { output: '', error: null, notices: [] }
    }

    const error = yamlErrorToValidation(doc)
    if (error) {
      return { output: '', error, notices: [] }
    }

    const notices = collectLossNotices(doc)

    if (docs.length > 1) {
      notices.unshift({
        kind: 'multi-document',
        message: `Only the first of ${docs.length} YAML documents was converted — JSON has no multi-document form.`,
      })
    }

    // `toJS()` is typed as `any` by the library. The cast is the narrowest
    // way to re-enter our own type system; the value is structurally a
    // JsonValue by construction because YAML scalars, maps, and sequences
    // map onto JSON primitives, objects, and arrays.
    const data = doc.toJS() as JsonValue

    return {
      output: JSON.stringify(data, null, jsonIndent(indent)),
      error: null,
      notices,
    }
  }

  function jsonToYaml(input: string, indent: IndentOption): ConversionResult {
    if (!input.trim()) {
      return { output: '', error: null, notices: [] }
    }

    const notices: ConversionNotice[] = []
    const cleaned = stripJsonComments(input)

    if (cleaned !== input) {
      notices.push({
        kind: 'comments-dropped',
        message: 'JSONC comments were stripped before conversion.',
      })
    }

    let data: JsonValue
    try {
      data = JSON.parse(cleaned) as JsonValue
    } catch (e) {
      // Reuse the JSON side's error mapper verbatim so both directions
      // produce identically-worded diagnostics.
      const mapped = mapJsonError(e, cleaned)
      return {
        output: '',
        error: {
          valid: false,
          error: mapped.message,
          line: mapped.line,
          column: mapped.column,
          friendlyMessage: mapped.message,
        },
        notices,
      }
    }

    if (indent === 'tab') {
      notices.push({
        kind: 'tab-indent-unsupported',
        message: 'YAML does not permit tab indentation — two spaces were used instead.',
      })
    }

    return {
      output: yamlStringify(data, {
        indent: yamlIndentWidth(indent),
        // Disable line folding: silently wrapping a long string is a
        // surprising edit to the user's data.
        lineWidth: 0,
      }),
      error: null,
      notices,
    }
  }

  function validateYaml(input: string): ValidationResult {
    if (!input.trim()) return { valid: true }
    const doc = parseAllDocuments(input)[0]
    if (!doc) return { valid: true }
    return yamlErrorToValidation(doc) ?? { valid: true }
  }

  return { yamlToJson, jsonToYaml, validateYaml }
}
