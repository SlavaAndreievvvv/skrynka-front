/**
 * Code rules of src/ that lint cannot express (docs/rules/security.md, i18n.md, react.md).
 * Pure: takes { path, source } pairs, like dependencyRules.ts. Test files are exempt.
 */
import type { SourceFile } from './dependencyRules.ts'

export interface CodeViolation {
  file: string
  line: number
  rule: string
}

interface CodeRule {
  rule: string
  /** Global regex over the whole file (comments blanked), so a match may span lines. */
  pattern: RegExp
  /** Narrows a match down to a violation; every match is one when absent. */
  isViolation?: (match: string) => boolean
  /** The one sanctioned place for the pattern. */
  isAllowedIn?: (path: string) => boolean
}

const BROWSER_STORAGE_FILE = 'src/core/common/services/browserStorage.ts'
const PASSWORD_FIELD_FOLDER = 'src/ui/PasswordField/'
/** Forms where the browser's password manager is welcome: sign-in, sign-up, password change, backup password. */
const CREDENTIAL_FORM_FOLDERS = ['src/features/auth/', 'src/features/backup/']
const TEXT_READERS = 'getMessages|getErrorMessage|getFormProblemMessage|getEntryProblemMessage|formatEntryCount|formatDate|formatInteger'
/** The result of buildEntryLink is named `…Link` (`entryLink.href`). */
const SAFE_HREF = /^href=\{\w*Link\.href\}$/
const NO_OPENER = 'rel="noopener noreferrer"'

const CODE_RULES: readonly CodeRule[] = [
  {
    rule: 'texts are read during render, not at module level (i18n.md)',
    // A module-scope const whose initializer calls a text reader right away (a function reading later is fine).
    pattern: new RegExp(
      `^(?:export )?(?:const|let) [^=]+=(?!\\s*(?:async\\s*)?(?:\\([^)]*\\)|\\w+)\\s*=>)(?!\\s*function\\b).*\\b(?:${TEXT_READERS})\\(`,
      'gm',
    ),
  },
  {
    rule: 'href only from buildEntryLink (`entryLink.href`) or a string literal (security.md)',
    pattern: /\bhref=\{[^}]*\}/g,
    isViolation: (match) => !SAFE_HREF.test(match),
  },
  {
    rule: 'target="_blank" needs rel="noopener noreferrer" on the same element',
    // A whole <a …> element: `=>` inside handlers is not its end.
    pattern: /<a\b(?:=>|[^>])*>/g,
    isViolation: (element) => element.includes('target="_blank"') && !element.includes(NO_OPENER),
  },
  {
    // A password manager treats any password input as a sign-in form: it would autofill the master
    // password into it, or offer to "update" the master password with a CVV typed there (security.md).
    rule: 'a password input only inside ui/PasswordField (security.md)',
    pattern: /\btype=\{?[^}\n>]*['"]password['"]/g,
    isAllowedIn: (path) => path.startsWith(PASSWORD_FIELD_FOLDER),
  },
  {
    rule: 'PasswordField only in credential forms: features/auth, features/backup (security.md)',
    pattern: /<PasswordField\b/g,
    isAllowedIn: (path) => CREDENTIAL_FORM_FOLDERS.some((folder) => path.startsWith(folder)),
  },
  {
    rule: 'browser storage only through getBrowserStorage (security.md)',
    pattern: /\b(?:localStorage|sessionStorage|indexedDB)\b/g,
    isAllowedIn: (path) => path === BROWSER_STORAGE_FILE,
  },
  {
    rule: 'no HTML injection or code evaluation (CSP, XSS)',
    pattern: /dangerouslySetInnerHTML|\.(?:inner|outer)HTML\s*=|\beval\(|\bnew Function\(|document\.write/g,
  },
  {
    rule: 'no inline styles (CSP style-src self)',
    pattern: /\sstyle=\{/g,
  },
  {
    rule: 'randomness only through core/crypto (crypto.getRandomValues)',
    pattern: /\bMath\.random\b/g,
  },
]

function isTestFile(path: string): boolean {
  return /\.(test|integration)\.tsx?$/.test(path) || path.includes('/testing/')
}

const QUOTES = new Set(["'", '"', '`'])

/** Ends of the comment that starts at `start`, or -1 when none starts there. */
function findCommentEnd(source: string, start: number): number {
  const opener = source.slice(start, start + 2)
  if (opener === '//') {
    const lineEnd = source.indexOf('\n', start)
    return lineEnd === -1 ? source.length : lineEnd
  }
  if (opener !== '/*') return -1
  const blockEnd = source.indexOf('*/', start + 2)
  return blockEnd === -1 ? source.length : blockEnd + 2
}

/** Blanks comments (keeping line numbers), but not `//` or `/*` inside string literals. */
function stripComments(source: string): string {
  let stripped = ''
  let openQuote: string | null = null
  let index = 0
  while (index < source.length) {
    const char = source[index]
    const commentEnd = openQuote ? -1 : findCommentEnd(source, index)
    if (commentEnd !== -1) {
      stripped += source.slice(index, commentEnd).replace(/[^\n]/g, ' ')
      index = commentEnd
      continue
    }
    const isEscape = openQuote !== null && char === '\\'
    const chunk = isEscape ? source.slice(index, index + 2) : char
    if (!isEscape && openQuote === char) openQuote = null
    else if (!isEscape && openQuote === null && QUOTES.has(char)) openQuote = char
    stripped += chunk
    index += chunk.length
  }
  return stripped
}

function getLineNumber(source: string, index: number): number {
  return source.slice(0, index).split('\n').length
}

function findRuleViolations(file: SourceFile, code: string, codeRule: CodeRule): CodeViolation[] {
  if (codeRule.isAllowedIn?.(file.path)) return []
  return [...code.matchAll(codeRule.pattern)]
    .filter((match) => codeRule.isViolation?.(match[0]) ?? true)
    .map((match) => ({ file: file.path, line: getLineNumber(code, match.index), rule: codeRule.rule }))
}

export function findCodeViolations(files: readonly SourceFile[]): CodeViolation[] {
  return files
    .filter((file) => file.path.startsWith('src/') && !isTestFile(file.path))
    .flatMap((file) => {
      const code = stripComments(file.source)
      return CODE_RULES.flatMap((codeRule) => findRuleViolations(file, code, codeRule))
    })
}
