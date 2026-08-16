export function stripJsonComments(input: string): string {
  let result = ''
  let inString = false
  let inSingleLineComment = false
  let inMultiLineComment = false
  let escapeNext = false

  for (let i = 0; i < input.length; i++) {
    const char = input[i]
    const next = input[i + 1]

    if (inSingleLineComment) {
      if (char === '\n') {
        inSingleLineComment = false
        result += char
      }
      continue
    }

    if (inMultiLineComment) {
      if (char === '*' && next === '/') {
        inMultiLineComment = false
        i++
      } else if (char === '\n') {
        result += char
      }
      continue
    }

    if (inString) {
      result += char
      if (escapeNext) {
        escapeNext = false
      } else if (char === '\\') {
        escapeNext = true
      } else if (char === '"') {
        inString = false
      }
      continue
    }

    if (char === '"') {
      inString = true
      result += char
      continue
    }

    if (char === '/' && next === '/') {
      inSingleLineComment = true
      i++
      continue
    }

    if (char === '/' && next === '*') {
      inMultiLineComment = true
      i++
      continue
    }

    result += char
  }

  return result
}
