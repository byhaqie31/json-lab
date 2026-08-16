export type TokenKind =
  'key' | 'string' | 'number' | 'boolean' | 'null' | 'punct' | 'comment' | 'plain'

export interface Token {
  text: string
  kind: TokenKind
}

/**
 * Above this size, tokenising is skipped and the source is returned as a
 * single plain run. Highlighting costs one element per token, and a
 * multi-megabyte document produces enough of them to lock up the tab.
 * Uncoloured text is the better failure; the full document still renders.
 */
const MAX_HIGHLIGHT_CHARS = 300_000

const WHITESPACE = /\s/

/** Merge neighbouring runs of the same kind so we emit fewer elements. */
function coalesce(tokens: Token[]): Token[] {
  const out: Token[] = []
  for (const token of tokens) {
    const last = out[out.length - 1]
    if (last && last.kind === token.kind) last.text += token.text
    else out.push({ ...token })
  }
  return out
}

/** Index just past the closing quote, tolerating an unterminated string. */
function endOfString(src: string, start: number): number {
  let i = start + 1
  while (i < src.length) {
    const c = src[i]
    if (c === '\\') {
      i += 2
      continue
    }
    if (c === '"') return i + 1
    i++
  }
  return i
}

function isDigit(c: string | undefined): boolean {
  return c !== undefined && c >= '0' && c <= '9'
}

/**
 * A string is a *key* when the next non-whitespace character after it is a
 * colon. That lookahead is what separates names from values.
 *
 * Must not throw: this also renders text the parser rejected.
 */
export function highlightJson(source: string): Token[] {
  if (!source) return []
  if (source.length > MAX_HIGHLIGHT_CHARS) return [{ text: source, kind: 'plain' }]

  const tokens: Token[] = []
  const n = source.length
  let i = 0

  while (i < n) {
    const c = source[i]
    if (c === undefined) break

    if (c === '"') {
      const end = endOfString(source, i)
      let j = end
      while (j < n && WHITESPACE.test(source[j] ?? '')) j++
      tokens.push({ text: source.slice(i, end), kind: source[j] === ':' ? 'key' : 'string' })
      i = end
      continue
    }

    if (c === '-' || isDigit(c)) {
      let j = i + 1
      while (j < n) {
        const d = source[j]
        if (isDigit(d) || d === '.' || d === 'e' || d === 'E' || d === '+' || d === '-') j++
        else break
      }
      tokens.push({ text: source.slice(i, j), kind: 'number' })
      i = j
      continue
    }

    if (source.startsWith('true', i) || source.startsWith('false', i)) {
      const word = source.startsWith('true', i) ? 'true' : 'false'
      tokens.push({ text: word, kind: 'boolean' })
      i += word.length
      continue
    }

    if (source.startsWith('null', i)) {
      tokens.push({ text: 'null', kind: 'null' })
      i += 4
      continue
    }

    if (c === '{' || c === '}' || c === '[' || c === ']' || c === ',' || c === ':') {
      tokens.push({ text: c, kind: 'punct' })
      i++
      continue
    }

    tokens.push({ text: c, kind: 'plain' })
    i++
  }

  return coalesce(tokens)
}

function classifyScalar(text: string): TokenKind {
  const t = text.trim()
  if (t === '') return 'plain'
  if (t === 'true' || t === 'false') return 'boolean'
  if (t === 'null' || t === '~') return 'null'
  if (/^-?\d+(\.\d+)?([eE][+-]?\d+)?$/.test(t)) return 'number'
  return 'string'
}

/** First `#` that begins a comment: outside quotes, at line start or after space. */
function commentStart(line: string): number {
  let inSingle = false
  let inDouble = false
  for (let i = 0; i < line.length; i++) {
    const c = line[i]
    if (c === '"' && !inSingle) inDouble = !inDouble
    else if (c === "'" && !inDouble) inSingle = !inSingle
    else if (
      c === '#' &&
      !inSingle &&
      !inDouble &&
      (i === 0 || WHITESPACE.test(line[i - 1] ?? ''))
    ) {
      return i
    }
  }
  return -1
}

function tokeniseYamlLine(line: string, out: Token[]): void {
  if (line === '') return

  const indent = line.length - line.trimStart().length
  if (indent > 0) out.push({ text: line.slice(0, indent), kind: 'plain' })
  let rest = line.slice(indent)

  if (rest.startsWith('#')) {
    out.push({ text: rest, kind: 'comment' })
    return
  }
  if (rest === '---' || rest === '...') {
    out.push({ text: rest, kind: 'punct' })
    return
  }

  // Sequence entries can nest: "- - value".
  while (rest.startsWith('- ') || rest === '-') {
    const marker = rest === '-' ? '-' : '- '
    out.push({ text: marker, kind: 'punct' })
    const inner = rest.slice(marker.length)
    const extra = inner.length - inner.trimStart().length
    if (extra > 0) out.push({ text: inner.slice(0, extra), kind: 'plain' })
    rest = inner.slice(extra)
  }

  if (rest === '') return
  if (rest.startsWith('#')) {
    out.push({ text: rest, kind: 'comment' })
    return
  }

  const hash = commentStart(rest)
  let trailing = ''
  if (hash >= 0) {
    trailing = rest.slice(hash)
    rest = rest.slice(0, hash)
  }

  const match = rest.match(/^("(?:[^"\\]|\\.)*"|'(?:[^']|'')*'|[^:]+?)(:)(\s*)([\s\S]*)$/)
  const key = match?.[1]
  if (match && key !== undefined) {
    out.push({ text: key, kind: 'key' })
    out.push({ text: ':', kind: 'punct' })
    const gap = match[3]
    if (gap) out.push({ text: gap, kind: 'plain' })
    const value = match[4] ?? ''
    if (value) out.push({ text: value, kind: classifyScalar(value) })
  } else if (rest) {
    out.push({ text: rest, kind: classifyScalar(rest) })
  }

  if (trailing) out.push({ text: trailing, kind: 'comment' })
}

/**
 * Line-based, not a full YAML parse. Distinguishing keys, scalars and
 * comments is all the viewer needs; anything unrecognised falls through
 * as a scalar.
 */
export function highlightYaml(source: string): Token[] {
  if (!source) return []
  if (source.length > MAX_HIGHLIGHT_CHARS) return [{ text: source, kind: 'plain' }]

  const tokens: Token[] = []
  const lines = source.split('\n')

  lines.forEach((line, index) => {
    tokeniseYamlLine(line, tokens)
    if (index < lines.length - 1) tokens.push({ text: '\n', kind: 'plain' })
  })

  return coalesce(tokens)
}

export function useSyntaxHighlight() {
  function highlight(source: string, language: 'json' | 'yaml'): Token[] {
    return language === 'json' ? highlightJson(source) : highlightYaml(source)
  }

  return { highlight, highlightJson, highlightYaml, MAX_HIGHLIGHT_CHARS }
}
