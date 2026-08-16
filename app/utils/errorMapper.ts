interface MappedError {
  line: number
  column: number
  message: string
}

function positionToLineCol(input: string, position: number): { line: number; column: number } {
  const lines = input.substring(0, position).split('\n')
  return {
    line: lines.length,
    column: (lines[lines.length - 1]?.length ?? 0) + 1,
  }
}

export function mapJsonError(error: unknown, input: string): MappedError {
  const raw = error instanceof Error ? error.message : String(error)

  // Extract position from standard JSON.parse errors
  // Formats: "at position X", "at line X column Y"
  let line = 1
  let column = 1

  const posMatch = raw.match(/at position (\d+)/)
  if (posMatch?.[1]) {
    const lc = positionToLineCol(input, Number.parseInt(posMatch[1], 10))
    line = lc.line
    column = lc.column
  }

  const lineColMatch = raw.match(/line (\d+) column (\d+)/)
  if (lineColMatch?.[1] && lineColMatch[2]) {
    line = Number.parseInt(lineColMatch[1], 10)
    column = Number.parseInt(lineColMatch[2], 10)
  }

  // Map to friendly messages
  let message = raw

  if (raw.includes("Unexpected token '}'") || raw.includes('Unexpected token }')) {
    message = `Unexpected closing brace } at line ${line}, column ${column}. Did you forget a comma or value?`
  } else if (raw.includes("Unexpected token ']'") || raw.includes('Unexpected token ]')) {
    message = `Unexpected closing bracket ] at line ${line}, column ${column}. Did you forget a comma or value?`
  } else if (raw.includes("Unexpected token ','") || raw.includes('Unexpected token ,')) {
    message = `Unexpected comma at line ${line}, column ${column}. You may have a trailing comma or double comma.`
  } else if (raw.includes('Unexpected end of JSON')) {
    message = `Unexpected end of input. Your JSON appears to be incomplete — check for missing closing braces or brackets.`
  } else if (raw.includes("Expected property name or '}'")) {
    message = `Expected a property name or closing brace at line ${line}, column ${column}. Check for trailing commas.`
  } else if (raw.includes("Unexpected token '")) {
    // Single quotes instead of double quotes
    const charMatch = raw.match(/Unexpected token '(.)'/)
    const char = charMatch?.[1]
    if (char === "'") {
      message = `Single quotes found at line ${line}, column ${column}. JSON requires double quotes for strings and keys.`
    } else {
      message = `Unexpected character '${char}' at line ${line}, column ${column}.`
    }
  } else if (raw.includes('Unexpected token')) {
    const tokenMatch = raw.match(/Unexpected token (.+?)(?:,| in)/)
    const token = tokenMatch?.[1]?.trim()
    message = `Unexpected token ${token} at line ${line}, column ${column}.`
  } else if (raw.includes('Expected')) {
    message = `${raw.split(' in JSON')[0]} at line ${line}, column ${column}.`
  }

  return { line, column, message }
}
