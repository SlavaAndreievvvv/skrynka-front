import type { CustomField } from './customFields.ts'

const LINE_BREAK = /\r?\n/
const EXPORT_PREFIX = /^export\s+/
const COMMENT_PREFIX = '#'
const SEPARATOR = '='
/** An unquoted value ends before ` #` (a comment); a `#` inside a word is part of the value. */
const INLINE_COMMENT = /\s+#.*$/
const QUOTES = new Set(['"', "'"])
const DOUBLE_QUOTE = '"'
const ESCAPE = '\\'
const DOUBLE_QUOTE_ESCAPES: Readonly<Record<string, string>> = { n: '\n', r: '\r', t: '\t', '"': '"', '\\': '\\' }
/** Values with these characters are written in double quotes so they read back unchanged. */
const NEEDS_QUOTES = /[\s#"'\\]/

interface EnvValue {
  value: string
  /** The last line the value occupied (a quoted value may span lines). */
  lastLineIndex: number
}

/** Index of the closing quote; escaped quotes are skipped inside double quotes. -1 when there is none. */
function findClosingQuote(text: string, quote: string): number {
  for (let index = 0; index < text.length; index++) {
    if (quote === DOUBLE_QUOTE && text[index] === ESCAPE) index++
    else if (text[index] === quote) return index
  }
  return -1
}

function unescapeDoubleQuoted(text: string): string {
  return text.replace(/\\(.)/g, (escaped, char: string) => DOUBLE_QUOTE_ESCAPES[char] ?? escaped)
}

/** A quoted value may continue on the next lines (a PEM key); an unclosed quote runs to the end. */
function readQuotedValue(lines: readonly string[], lineIndex: number, rawValue: string): EnvValue {
  const quote = rawValue[0]
  let text = rawValue.slice(1)
  let lastLineIndex = lineIndex
  let closingIndex = findClosingQuote(text, quote)
  while (closingIndex === -1 && lastLineIndex + 1 < lines.length) {
    lastLineIndex++
    text += `\n${lines[lastLineIndex]}`
    closingIndex = findClosingQuote(text, quote)
  }
  const quoted = closingIndex === -1 ? text : text.slice(0, closingIndex)
  return { value: quote === DOUBLE_QUOTE ? unescapeDoubleQuoted(quoted) : quoted, lastLineIndex }
}

function readEnvValue(lines: readonly string[], lineIndex: number, rawValue: string): EnvValue {
  if (QUOTES.has(rawValue[0] ?? '')) return readQuotedValue(lines, lineIndex, rawValue)
  return { value: rawValue.replace(INLINE_COMMENT, '').trimEnd(), lastLineIndex: lineIndex }
}

/**
 * `.env` text → secret custom fields: `KEY=value`, `export KEY=…`, quotes, `#` comments, blank lines.
 * A repeated key keeps its first position and its last value (as dotenv does). Lines without `=` are skipped.
 */
export function parseEnvFile(envText: string): CustomField[] {
  const lines = envText.split(LINE_BREAK)
  const valuesByName = new Map<string, string>()
  for (let lineIndex = 0; lineIndex < lines.length; lineIndex++) {
    const line = lines[lineIndex].trim().replace(EXPORT_PREFIX, '')
    const separatorIndex = line.indexOf(SEPARATOR)
    if (line.startsWith(COMMENT_PREFIX) || separatorIndex <= 0) continue
    const envValue = readEnvValue(lines, lineIndex, line.slice(separatorIndex + 1).trimStart())
    valuesByName.set(line.slice(0, separatorIndex).trim(), envValue.value)
    lineIndex = envValue.lastLineIndex
  }
  return [...valuesByName].map(([name, value]) => ({ name, value, isSecret: true }))
}

function quoteEnvValue(value: string): string {
  if (!NEEDS_QUOTES.test(value)) return value
  const escaped = value
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r')
    .replace(/\t/g, '\\t')
  return `"${escaped}"`
}

/** Custom fields → `.env` text that parseEnvFile (and dotenv) read back unchanged. Unnamed rows are skipped. */
export function buildEnvFile(fields: readonly CustomField[]): string {
  const lines = fields
    .filter((field) => field.name.trim() !== '')
    .map((field) => `${field.name.trim()}${SEPARATOR}${quoteEnvValue(field.value)}`)
  return `${lines.join('\n')}\n`
}
