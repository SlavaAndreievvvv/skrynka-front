import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { describe, it } from 'node:test'
import { findCodeViolations } from './codeRules.ts'
import { findDependencyViolations, type SourceFile } from './dependencyRules.ts'

const REPO_ROOT = join(import.meta.dirname, '..', '..')

function readSourceFiles(directory: string): SourceFile[] {
  return readdirSync(directory).flatMap((entry) => {
    const path = join(directory, entry)
    if (statSync(path).isDirectory()) return readSourceFiles(path)
    if (!/\.tsx?$/.test(entry)) return []
    return [{ path: relative(REPO_ROOT, path).split(sep).join('/'), source: readFileSync(path, 'utf8') }]
  })
}

const rulesOf = (files: SourceFile[]) => findDependencyViolations(files).map((violation) => violation.rule)

describe('architecture: the codebase', () => {
  const sourceFiles = readSourceFiles(join(REPO_ROOT, 'src'))

  it('src/ follows every layer rule', () => {
    const violations = findDependencyViolations(sourceFiles)
    assert.deepEqual(violations, [], JSON.stringify(violations, null, 2))
  })

  it('src/ follows every code rule', () => {
    const violations = findCodeViolations(sourceFiles)
    assert.deepEqual(violations, [], JSON.stringify(violations, null, 2))
  })
})

describe('architecture: each rule catches its violation', () => {
  const cases: [string, SourceFile, RegExp][] = [
    [
      'core imports React',
      { path: 'src/core/vault/services/x.ts', source: "import { useState } from 'react'" },
      /core may not import the package "react"/,
    ],
    [
      'core imports a feature',
      { path: 'src/core/vault/services/x.ts', source: "import { a } from '#features/auth/index.ts'" },
      /core may not import features/,
    ],
    [
      'core module bypasses another module index',
      { path: 'src/core/vault/services/x.ts', source: "import { a } from '#core/api/services/apiClient.ts'" },
      /must go through index\.ts/,
    ],
    [
      'ui imports core',
      { path: 'src/ui/Button/Button.tsx', source: "import { a } from '#core/session/index.ts'" },
      /ui may not import core/,
    ],
    [
      'feature imports another feature',
      { path: 'src/features/auth/ui/X/X.tsx', source: "import { a } from '#features/vault/index.ts'" },
      /features may not import another feature/,
    ],
    [
      'feature imports react-router (routing belongs to app)',
      { path: 'src/features/auth/ui/X/X.tsx', source: "import { NavLink } from 'react-router'" },
      /features may not import the package "react-router"/,
    ],
    [
      'page imports app',
      { path: 'src/pages/LoginPage/LoginPage.tsx', source: "import { session } from '../../app/services.ts'" },
      /pages may not import app/,
    ],
    [
      'cross-unit import uses a relative path',
      { path: 'src/pages/LoginPage/LoginPage.tsx', source: "import { a } from '../../features/auth/index.ts'" },
      /use #aliases/,
    ],
    [
      'production code imports node:',
      { path: 'src/core/vault/services/x.ts', source: "import { a } from 'node:fs'" },
      /node: modules only in tests/,
    ],
  ]

  for (const [name, file, expectedRule] of cases) {
    it(name, () => {
      const [rule] = rulesOf([file])
      assert.match(rule ?? '(no violation found)', expectedRule)
    })
  }

  it('allowed imports pass', () => {
    const allowed: SourceFile[] = [
      { path: 'src/features/auth/ui/X/X.tsx', source: "import { a } from '#core/session/index.ts'\nimport { B } from '#ui/Button/index.ts'\nimport { c } from '../../hooks/useAuthSubmit.ts'" },
      { path: 'src/app/router/router.tsx', source: "import { LoginPage } from '#pages/LoginPage/index.ts'\nimport { createBrowserRouter } from 'react-router'" },
      { path: 'src/core/vault/services/vault.test.ts', source: "import assert from 'node:assert/strict'\nimport { V } from '#core/crypto/testing/vectorV1.ts'" },
    ]
    assert.deepEqual(findDependencyViolations(allowed), [])
  })
})

describe('code rules: each rule catches its violation', () => {
  const file = (path: string, source: string): SourceFile => ({ path, source })
  const lines = (...sourceLines: string[]) => sourceLines.join('\n')
  const cases: [string, SourceFile, RegExp][] = [
    ['a text read at module level', file('src/features/vault/ui/X/X.tsx', 'const text = getMessages().vault'), /during render/],
    ['an error text at module level', file('src/features/vault/utils/x.ts', 'export const FALLBACK = getErrorMessage(null)'), /during render/],
    ['user text put into href', file('src/features/vault/ui/X/X.tsx', '<a href={entry.url}>'), /href only from buildEntryLink/],
    ['an href that only looks like a link result', file('src/features/vault/ui/X/X.tsx', '<a href={location.href}>'), /href only from buildEntryLink/],
    [
      'noopener missing on a wrapped element',
      file('src/features/vault/ui/X/X.tsx', lines('<a', '  href={entryLink.href}', '  onClick={() => track()}', '  target="_blank"', '>')),
      /noopener/,
    ],
    [
      'a violation hidden after "/*" inside a string',
      file('src/ui/X/X.tsx', lines("const GLOB = '/*'", 'node.innerHTML = html', '/** docs */')),
      /HTML injection/,
    ],
    ['a new tab without noopener', file('src/features/vault/ui/X/X.tsx', '<a href="https://x.example" target="_blank">'), /noopener/],
    ['localStorage outside its one place', file('src/features/auth/utils/x.ts', "localStorage.setItem('k', 'v')"), /getBrowserStorage/],
    ['innerHTML', file('src/ui/X/X.tsx', 'node.innerHTML = html'), /HTML injection/],
    ['dangerouslySetInnerHTML', file('src/ui/X/X.tsx', '<div dangerouslySetInnerHTML={{ __html: x }} />'), /HTML injection/],
    ['eval', file('src/core/x/services/x.ts', 'eval(code)'), /HTML injection/],
    ['an inline style', file('src/ui/X/X.tsx', '<div style={{ color: "red" }} />'), /inline styles/],
    ['Math.random', file('src/core/x/services/x.ts', 'const n = Math.random()'), /randomness/],
    ['a password input in the vault', file('src/features/vault/ui/X/X.tsx', '<input type="password" />'), /password input only/],
    [
      'a computed password type',
      file('src/features/vault/ui/X/X.tsx', "<TextField type={isMasked ? 'password' : 'text'} />"),
      /password input only/,
    ],
    ['PasswordField outside credential forms', file('src/features/vault/ui/X/X.tsx', '<PasswordField label="CVV" />'), /credential forms/],
  ]

  for (const [name, sourceFile, expectedRule] of cases) {
    it(name, () => {
      const [violation] = findCodeViolations([sourceFile])
      assert.match(violation?.rule ?? '(no violation found)', expectedRule)
    })
  }

  it('allowed code passes', () => {
    const allowed: SourceFile[] = [
      file(
        'src/features/vault/ui/X/X.tsx',
        '  const text = getMessages().vault\n<a href={entryLink.href} target="_blank" rel="noopener noreferrer">',
      ),
      file('src/core/common/services/browserStorage.ts', 'return globalThis.localStorage'),
      file(
        'src/core/session/services/x.ts',
        '/** Next to the language, the only thing kept in localStorage. */\n// never Math.random',
      ),
      file('src/core/vault/services/x.test.ts', 'const n = Math.random()'),
      file(
        'src/features/vault/utils/x.ts',
        lines('export const getTitle = () => getMessages().vault.title', 'const read = async (id) => formatDate(id)'),
      ),
      file(
        'src/features/vault/ui/X/X.tsx',
        lines('<a', '  rel="noopener noreferrer"', '  onClick={() => track()}', '  target="_blank"', '  href={entryLink.href}', '>'),
      ),
      file('src/core/vault/entities/x.ts', "const SCHEME = 'https://' // not a comment start inside the string"),
      file('src/ui/PasswordField/PasswordField.tsx', "<TextField type={isVisible ? 'text' : 'password'} />"),
      file('src/features/auth/ui/LoginForm/LoginForm.tsx', '<PasswordField label="Пароль" autoComplete="current-password" />'),
      file('src/features/backup/ui/ImportBackup/ImportBackup.tsx', '<PasswordField label="Пароль бекапу" />'),
      file('src/features/vault/ui/X/X.tsx', 'autoComplete="new-password"'),
    ]
    assert.deepEqual(findCodeViolations(allowed), [])
  })
})
