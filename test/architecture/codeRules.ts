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
  pattern: RegExp
  /** Files where the pattern is the whole point (the one sanctioned place). */
  isAllowedIn?: (path: string) => boolean
}

const BROWSER_STORAGE_FILE = 'src/core/common/services/browserStorage.ts'

const CODE_RULES: readonly CodeRule[] = [
  {
    rule: 'texts are read during render, not at module level (i18n.md)',
    // Not indented = module scope: a text read there never follows a language switch.
    pattern: /^(?:export )?(?:const|let) .*\b(?:getMessages|getErrorMessage|getFormProblemMessage|getEntryProblemMessage|formatEntryCount|formatDate|formatInteger)\(/,
  },
  {
    rule: 'href only from buildEntryLink (`link.href`) or a string literal (security.md)',
    pattern: /\bhref=\{(?![\w.]+\.href\})/,
  },
  {
    rule: 'target="_blank" needs rel="noopener noreferrer" on the same element',
    pattern: /target="_blank"(?![^>]*rel="noopener noreferrer")/,
  },
  {
    rule: 'browser storage only through getBrowserStorage (security.md)',
    pattern: /\b(?:localStorage|sessionStorage|indexedDB)\b/,
    isAllowedIn: (path) => path === BROWSER_STORAGE_FILE,
  },
  {
    rule: 'no HTML injection or code evaluation (CSP, XSS)',
    pattern: /dangerouslySetInnerHTML|\.(?:inner|outer)HTML\s*=|\beval\(|\bnew Function\(|document\.write/,
  },
  {
    rule: 'no inline styles (CSP style-src self)',
    pattern: /\sstyle=\{/,
  },
  {
    rule: 'randomness only through core/crypto (crypto.getRandomValues)',
    pattern: /\bMath\.random\b/,
  },
]

function isTestFile(path: string): boolean {
  return /\.(test|integration)\.tsx?$/.test(path) || path.includes('/testing/')
}

/** Comments may name what they forbid; strings stay (`'https://'` keeps its `//`-less head, harmless here). */
function stripComments(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' '))
    .replace(/(^|[^:'"])\/\/.*$/gm, '$1')
}

export function findCodeViolations(files: readonly SourceFile[]): CodeViolation[] {
  return files
    .filter((file) => file.path.startsWith('src/') && !isTestFile(file.path))
    .flatMap((file) => {
      const lines = stripComments(file.source).split('\n')
      return CODE_RULES.flatMap(({ rule, pattern, isAllowedIn }) => {
        if (isAllowedIn?.(file.path)) return []
        return lines.flatMap((line, index) => (pattern.test(line) ? [{ file: file.path, line: index + 1, rule }] : []))
      })
    })
}
