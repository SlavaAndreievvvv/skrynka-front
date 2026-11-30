import type { CustomField } from '../entities/customFields.ts'

/*
 * `.env` the way dotenv reads it: unquoted values end at ` #`; '…' and `…` are literal; "…" expands only
 * \n and \r; any quoted value may span lines. Writing follows the same rules, so what we copy reads back
 * unchanged in dotenv and in parseEnvFile.
 */

const LINE_BREAK = /\r?\n/
const EXPORT_PREFIX = /^export\s+/
const COMMENT_PREFIX = '#'
const SEPARATOR = '='
/** An unquoted value ends before ` #` (a comment); a `#` inside a word is part of the value. */
const INLINE_COMMENT = /\s+#.*$/
const DOUBLE_QUOTE = '"'
/** In the order we prefer them when writing: the first one the value does not contain. */
const QUOTES = ["'", '`', DOUBLE_QUOTE] as const
const ESCAPE = '\\'
const DOUBLE_QUOTE_ESCAPES = /\\([nr])/g
const EXPANDED_ESCAPES: Readonly<Record<string, string>> = { n: '\n', r: '\r' }
/** Safe to write without quotes: no whitespace, no comment sign, no leading quote. */
const PLAIN_VALUE = /^(?![`'"])[^\s#]*$/
/** dotenv keys are `[\w.-]+`; anything else in a field name becomes `_`. */
const INVALID_KEY_CHARS = /[^\w.-]+/g
const KEY_REPLACEMENT = '_'

interface EnvValue {
  value: string
  /** The last line the value occupied (a quoted value may span lines). */
  lastLineIndex: number
}

function isQuote(char: string | undefined): boolean {
  return QUOTES.some((quote) => quote === char)
}

/** Index of the closing quote; `\"` does not close a double-quoted value. -1 when there is none. */
function findClosingQuote(text: string, quote: string): number {
  for (let index = 0; index < text.length; index++) {
    if (quote === DOUBLE_QUOTE && text[index] === ESCAPE) index++
    else if (text[index] === quote) return index
  }
  return -1
}

/** The quoted text up to its closing quote, possibly on a later line; null when it never closes. */
function readQuotedValue(lines: readonly string[], lineIndex: number, rawValue: string): EnvValue | null {
  const quote = rawValue[0] ?? ''
  let text = rawValue.slice(1)
  for (let lastLineIndex = lineIndex; lastLineIndex < lines.length; lastLineIndex++) {
    if (lastLineIndex > lineIndex) text += `\n${lines[lastLineIndex]}`
    const closingIndex = findClosingQuote(text, quote)
    if (closingIndex === -1) continue
    const quoted = text.slice(0, closingIndex)
    const value = quote === DOUBLE_QUOTE ? quoted.replace(DOUBLE_QUOTE_ESCAPES, (_, char: string) => EXPANDED_ESCAPES[char] ?? '') : quoted
    return { value, lastLineIndex }
  }
  return null
}

/** An unclosed quote is just part of an unquoted value (as in dotenv): it never swallows the next lines. */
function readEnvValue(lines: readonly string[], lineIndex: number, rawValue: string): EnvValue {
  const quoted = isQuote(rawValue[0]) ? readQuotedValue(lines, lineIndex, rawValue) : null
  return quoted ?? { value: rawValue.replace(INLINE_COMMENT, '').trimEnd(), lastLineIndex: lineIndex }
}

/**
 * `.env` text → secret custom fields: `KEY=value`, `export KEY=…`, quotes, `#` comments, blank lines.
 * A repeated key keeps its first position and its last value (as dotenv does). Lines without `=` are skipped.
 */
export function parseEnvFile(envText: string): CustomField[] {
  const lines = envText.split(LINE_BREAK)
  const valuesByName = new Map<string, string>()
  for (let lineIndex = 0; lineIndex < lines.length; lineIndex++) {
    const line = lines[lineIndex].trimStart().replace(EXPORT_PREFIX, '')
    const separatorIndex = line.indexOf(SEPARATOR)
    if (line.startsWith(COMMENT_PREFIX) || separatorIndex <= 0) continue
    const envValue = readEnvValue(lines, lineIndex, line.slice(separatorIndex + 1).trimStart())
    valuesByName.set(line.slice(0, separatorIndex).trim(), envValue.value)
    lineIndex = envValue.lastLineIndex
  }
  return [...valuesByName].map(([name, value]) => ({ name, value, isSecret: true }))
}

/** Plain when safe, else in the first quote the value does not contain (literal, line breaks kept as is). */
function quoteEnvValue(value: string): string {
  if (PLAIN_VALUE.test(value)) return value
  const quote = QUOTES.find((candidate) => !value.includes(candidate)) ?? DOUBLE_QUOTE
  return `${quote}${value}${quote}`
}

function toEnvKey(fieldName: string): string {
  return fieldName.trim().replace(INVALID_KEY_CHARS, KEY_REPLACEMENT)
}

/**
 * Custom fields → `.env` that dotenv and parseEnvFile read back unchanged. Names become valid keys
 * («Expiry date» → `Expiry_date`); unnamed rows are skipped. A value holding ' ` and " at once
 * cannot be written exactly in dotenv — it goes in double quotes.
 */
export function buildEnvFile(fields: readonly CustomField[]): string {
  const lines = fields
    .map((field) => ({ key: toEnvKey(field.name), value: field.value }))
    .filter((envLine) => envLine.key !== '')
    .map((envLine) => `${envLine.key}${SEPARATOR}${quoteEnvValue(envLine.value)}`)
  return `${lines.join('\n')}\n`
}
