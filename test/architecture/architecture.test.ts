import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { describe, it } from 'node:test'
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
  it('src/ follows every layer rule', () => {
    const violations = findDependencyViolations(readSourceFiles(join(REPO_ROOT, 'src')))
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
