import { describe, it, expect } from 'vitest'
import { highlightJson, highlightYaml, type Token } from '~/composables/useSyntaxHighlight'

/** Reassembled output must equal the input exactly — highlighting never edits. */
function rebuild(tokens: Token[]): string {
  return tokens.map((t) => t.text).join('')
}

function kindOf(tokens: Token[], text: string): string | undefined {
  return tokens.find((t) => t.text === text)?.kind
}

describe('highlightJson', () => {
  it('is lossless', () => {
    const src = '{\n  "a": [1, true, null, "s"]\n}'
    expect(rebuild(highlightJson(src))).toBe(src)
  })

  it('distinguishes a key from a string value', () => {
    const tokens = highlightJson('{"name": "value"}')
    expect(kindOf(tokens, '"name"')).toBe('key')
    expect(kindOf(tokens, '"value"')).toBe('string')
  })

  it('treats a key as a key even with whitespace before the colon', () => {
    const tokens = highlightJson('{"name"   : 1}')
    expect(kindOf(tokens, '"name"')).toBe('key')
  })

  it('treats array strings as values, not keys', () => {
    const tokens = highlightJson('["a", "b"]')
    expect(kindOf(tokens, '"a"')).toBe('string')
    expect(kindOf(tokens, '"b"')).toBe('string')
  })

  it('classifies literals and numbers', () => {
    const tokens = highlightJson('{"a":1,"b":-2.5e3,"c":true,"d":false,"e":null}')
    expect(kindOf(tokens, '1')).toBe('number')
    expect(kindOf(tokens, '-2.5e3')).toBe('number')
    expect(kindOf(tokens, 'true')).toBe('boolean')
    expect(kindOf(tokens, 'false')).toBe('boolean')
    expect(kindOf(tokens, 'null')).toBe('null')
  })

  it('does not mistake a colon inside a string for a key separator', () => {
    const tokens = highlightJson('{"url": "http://x.com"}')
    expect(kindOf(tokens, '"url"')).toBe('key')
    expect(kindOf(tokens, '"http://x.com"')).toBe('string')
  })

  it('handles escaped quotes inside strings', () => {
    const src = '{"q": "she said \\"hi\\""}'
    const tokens = highlightJson(src)
    expect(rebuild(tokens)).toBe(src)
    expect(kindOf(tokens, '"q"')).toBe('key')
  })

  it('does not throw on malformed input and stays lossless', () => {
    const src = '{"a": , ] "unterminated'
    expect(() => highlightJson(src)).not.toThrow()
    expect(rebuild(highlightJson(src))).toBe(src)
  })

  it('returns a single plain run above the size cap', () => {
    const huge = `{"a":"${'x'.repeat(300_001)}"}`
    const tokens = highlightJson(huge)
    expect(tokens).toHaveLength(1)
    expect(tokens[0]?.kind).toBe('plain')
  })

  it('returns nothing for empty input', () => {
    expect(highlightJson('')).toEqual([])
  })
})

describe('highlightYaml', () => {
  it('is lossless', () => {
    const src = '# note\nkey: value\nlist:\n  - one\n  - 2\n'
    expect(rebuild(highlightYaml(src))).toBe(src)
  })

  it('marks mapping keys', () => {
    const tokens = highlightYaml('name: Ada\n')
    expect(kindOf(tokens, 'name')).toBe('key')
    expect(kindOf(tokens, 'Ada')).toBe('string')
  })

  it('marks full-line and trailing comments', () => {
    const tokens = highlightYaml('# lead\na: 1 # trail\n')
    expect(kindOf(tokens, '# lead')).toBe('comment')
    expect(kindOf(tokens, '# trail')).toBe('comment')
  })

  it('does not treat a hash inside a quoted string as a comment', () => {
    const tokens = highlightYaml('colour: "#ff0000"\n')
    expect(tokens.some((t) => t.kind === 'comment')).toBe(false)
  })

  it('classifies scalar types', () => {
    const tokens = highlightYaml('n: 42\nf: -1.5\nb: true\nz: null\ns: text\n')
    expect(kindOf(tokens, '42')).toBe('number')
    expect(kindOf(tokens, '-1.5')).toBe('number')
    expect(kindOf(tokens, 'true')).toBe('boolean')
    expect(kindOf(tokens, 'null')).toBe('null')
    expect(kindOf(tokens, 'text')).toBe('string')
  })

  it('marks sequence dashes and document markers as punctuation', () => {
    const tokens = highlightYaml('---\n- one\n')
    expect(kindOf(tokens, '---')).toBe('punct')
    expect(kindOf(tokens, '- ')).toBe('punct')
  })

  it('returns a single plain run above the size cap', () => {
    const tokens = highlightYaml('a: ' + 'x'.repeat(300_001))
    expect(tokens).toHaveLength(1)
    expect(tokens[0]?.kind).toBe('plain')
  })

  it('returns nothing for empty input', () => {
    expect(highlightYaml('')).toEqual([])
  })
})
