import { describe, it, expect } from 'vitest'
import { useYamlConverter } from '~/composables/useYamlConverter'

const { jsonToYaml, yamlToJson, validateYaml } = useYamlConverter()

describe('jsonToYaml', () => {
  it('converts a flat object', () => {
    const r = jsonToYaml('{"a":1,"b":"two"}', '2')
    expect(r.error).toBeNull()
    expect(r.output).toBe('a: 1\nb: two\n')
  })

  it('honours the indent width', () => {
    const r = jsonToYaml('{"outer":{"inner":1}}', '4')
    expect(r.output).toBe('outer:\n    inner: 1\n')
  })

  it('falls back to two spaces for tab indent and says so', () => {
    const r = jsonToYaml('{"outer":{"inner":1}}', 'tab')
    expect(r.output).toBe('outer:\n  inner: 1\n')
    expect(r.notices.map((n) => n.kind)).toContain('tab-indent-unsupported')
  })

  it('preserves arrays, nulls, booleans and nested structures', () => {
    const source = '{"list":[1,null,true],"nested":{"deep":{"deeper":"x"}}}'
    const yaml = jsonToYaml(source, '2').output
    const back = yamlToJson(yaml, '2').output
    expect(JSON.parse(back)).toEqual(JSON.parse(source))
  })

  it('does not fold long strings', () => {
    const long = 'x'.repeat(300)
    const r = jsonToYaml(JSON.stringify({ long }), '2')
    expect(r.output).toContain(long)
    expect(r.output.trimEnd().split('\n')).toHaveLength(1)
  })

  it('strips JSONC comments and reports it', () => {
    const r = jsonToYaml('{"a":1 // note\n}', '2')
    expect(r.error).toBeNull()
    expect(r.output).toBe('a: 1\n')
    expect(r.notices.map((n) => n.kind)).toContain('comments-dropped')
  })

  it('does not mistake a URL inside a string for a comment', () => {
    const r = jsonToYaml('{"url":"http://example.com/a"}', '2')
    expect(r.error).toBeNull()
    expect(yamlToJson(r.output, '2').output).toContain('http://example.com/a')
  })

  it('reports invalid JSON with a line and column', () => {
    const r = jsonToYaml('{"a":}', '2')
    expect(r.error).not.toBeNull()
    expect(r.error?.valid).toBe(false)
    expect(r.error?.line).toBeGreaterThanOrEqual(1)
    expect(r.error?.friendlyMessage).toBeTruthy()
  })

  it('returns empty output for empty input', () => {
    expect(jsonToYaml('   ', '2')).toEqual({ output: '', error: null, notices: [] })
  })
})

describe('yamlToJson', () => {
  it('converts a flat mapping', () => {
    const r = yamlToJson('a: 1\nb: two\n', '2')
    expect(r.error).toBeNull()
    expect(JSON.parse(r.output)).toEqual({ a: 1, b: 'two' })
  })

  it('honours the indent width', () => {
    const r = yamlToJson('outer:\n  inner: 1\n', '4')
    expect(r.output).toBe('{\n    "outer": {\n        "inner": 1\n    }\n}')
  })

  it('uses real tabs when tab indent is selected', () => {
    const r = yamlToJson('a: 1\n', 'tab')
    expect(r.output).toBe('{\n\t"a": 1\n}')
  })

  it('warns that comments are dropped', () => {
    const r = yamlToJson('# leading\na: 1 # trailing\n', '2')
    expect(r.error).toBeNull()
    expect(JSON.parse(r.output)).toEqual({ a: 1 })
    expect(r.notices.map((n) => n.kind)).toContain('comments-dropped')
  })

  it('expands anchors and aliases, and warns', () => {
    const src = 'base: &b\n  x: 1\nderived: *b\n'
    const r = yamlToJson(src, '2')
    expect(r.error).toBeNull()
    expect(JSON.parse(r.output)).toEqual({ base: { x: 1 }, derived: { x: 1 } })
    expect(r.notices.map((n) => n.kind)).toContain('anchors-expanded')
  })

  it('converts only the first document and warns when there are several', () => {
    const r = yamlToJson('a: 1\n---\nb: 2\n', '2')
    expect(JSON.parse(r.output)).toEqual({ a: 1 })
    expect(r.notices.map((n) => n.kind)).toContain('multi-document')
  })

  it('warns about non-string mapping keys', () => {
    const r = yamlToJson('1: one\ntrue: yes\n', '2')
    expect(r.notices.map((n) => n.kind)).toContain('non-string-keys')
  })

  it('reports a syntax error with a line and column', () => {
    const r = yamlToJson('a: 1\n  b: 2\n', '2')
    expect(r.error).not.toBeNull()
    expect(r.error?.valid).toBe(false)
    expect(r.error?.line).toBeGreaterThanOrEqual(1)
    expect(r.error?.column).toBeGreaterThanOrEqual(1)
  })

  it('returns empty output for empty input', () => {
    expect(yamlToJson('\n  \n', '2')).toEqual({ output: '', error: null, notices: [] })
  })
})

describe('round tripping', () => {
  const cases: Record<string, unknown> = {
    'empty object': {},
    'empty array': [],
    unicode: { ключ: '值', emoji: '🎈' },
    'special strings': { yes: 'yes', no: 'no', nullish: 'null', numeric: '42' },
    'deep nesting': { a: { b: { c: { d: { e: [1, 2, { f: true }] } } } } },
    'negative and float': { n: -1, f: 3.14, zero: 0 },
    'string with newline': { s: 'line one\nline two' },
    'string with quotes': { s: 'she said "hi"' },
  }

  for (const [name, value] of Object.entries(cases)) {
    it(`survives JSON → YAML → JSON: ${name}`, () => {
      const source = JSON.stringify(value)
      const yaml = jsonToYaml(source, '2')
      expect(yaml.error).toBeNull()
      const back = yamlToJson(yaml.output, '2')
      expect(back.error).toBeNull()
      expect(JSON.parse(back.output)).toEqual(value)
    })
  }

  it('keeps strings that look like booleans as strings', () => {
    // YAML 1.1 treated `yes`/`no` as booleans; YAML 1.2 does not. This
    // asserts we are on 1.2 semantics and will not corrupt the value.
    const yaml = jsonToYaml('{"answer":"yes"}', '2').output
    const back = JSON.parse(yamlToJson(yaml, '2').output)
    expect(back.answer).toBe('yes')
  })
})

describe('validateYaml', () => {
  it('accepts valid YAML', () => {
    expect(validateYaml('a: 1\n')).toEqual({ valid: true })
  })

  it('accepts empty input', () => {
    expect(validateYaml('')).toEqual({ valid: true })
  })

  it('rejects malformed YAML with position information', () => {
    const r = validateYaml('a: 1\n  b: 2\n')
    expect(r.valid).toBe(false)
    expect(r.line).toBeGreaterThanOrEqual(1)
  })
})
