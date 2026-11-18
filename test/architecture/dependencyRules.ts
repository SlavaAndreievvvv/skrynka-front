/**
 * Layer rules of src/ (docs/rules/architecture.md), checked on import graphs.
 * Pure: takes { path, source } pairs, so it runs on the real codebase and on
 * synthetic examples alike.
 */
import { posix } from 'node:path'

export interface SourceFile {
  /** Path relative to the repo root, with forward slashes: `src/core/api/index.ts`. */
  path: string
  source: string
}

export interface DependencyViolation {
  file: string
  importPath: string
  rule: string
}

type Layer = 'core' | 'features' | 'pages' | 'ui' | 'i18n' | 'app' | 'main'

interface Unit {
  layer: Layer
  /** core/<module>, features/<name>, pages/<Page>, ui/<Component>, i18n, app, main */
  id: string
}

const ALIAS_PREFIX = /^#(core|features|pages|ui|i18n)\//
const IMPORT_SPECIFIER = /(?:from|import)\s+'([^']+)'/g

/** Which layers each layer may import (besides itself). */
const ALLOWED_LAYERS: Record<Layer, readonly Layer[]> = {
  core: ['core'],
  i18n: ['core'],
  ui: ['ui'],
  features: ['core', 'ui', 'i18n'],
  pages: ['features', 'core', 'ui', 'i18n'],
  app: ['pages', 'features', 'core', 'ui', 'i18n'],
  main: ['app'],
}

/** Which npm packages each layer may import. `node:*` is allowed in tests only. */
const ALLOWED_PACKAGES: Record<Layer, readonly string[]> = {
  core: [],
  i18n: [],
  ui: ['react', 'clsx'],
  features: ['react', 'clsx'],
  pages: ['react'],
  app: ['react', 'react-dom', 'react-router', 'clsx'],
  main: [],
}

function isTestFile(path: string): boolean {
  return /\.(test|integration)\.tsx?$/.test(path) || path.includes('/testing/')
}

function getUnit(path: string): Unit | null {
  const segments = path.split('/')
  if (segments[0] !== 'src') return null
  if (segments[1] === 'main.tsx') return { layer: 'main', id: 'main' }
  const layer = segments[1] as Layer
  if (layer === 'i18n' || layer === 'app') return { layer, id: layer }
  if (layer === 'core' || layer === 'features' || layer === 'pages' || layer === 'ui') {
    return { layer, id: `${layer}/${segments[2]}` }
  }
  return null
}

function resolveImport(fromPath: string, importPath: string): string | null {
  if (ALIAS_PREFIX.test(importPath)) return `src/${importPath.slice(1)}`
  if (importPath.startsWith('.')) return posix.normalize(posix.join(posix.dirname(fromPath), importPath))
  return null
}

function getPackageName(importPath: string): string {
  const segments = importPath.split('/')
  return importPath.startsWith('@') ? segments.slice(0, 2).join('/') : segments[0]
}

function checkImport(file: SourceFile, unit: Unit, importPath: string): string | null {
  const target = resolveImport(file.path, importPath)

  if (target === null) {
    if (importPath.startsWith('node:')) return isTestFile(file.path) ? null : 'node: modules only in tests'
    const packageName = getPackageName(importPath)
    return ALLOWED_PACKAGES[unit.layer].includes(packageName)
      ? null
      : `${unit.layer} may not import the package "${packageName}"`
  }

  const targetUnit = getUnit(target)
  if (targetUnit === null) return null
  if (targetUnit.id === unit.id) return null

  const isSiblingUnit = unit.layer === targetUnit.layer
  if (isSiblingUnit && (unit.layer === 'features' || unit.layer === 'pages')) {
    return `${unit.layer} may not import another ${unit.layer.replace(/s$/, '')}`
  }
  if (!isSiblingUnit && !ALLOWED_LAYERS[unit.layer].includes(targetUnit.layer)) {
    return `${unit.layer} may not import ${targetUnit.layer}`
  }
  const isTestHelperImport = isTestFile(file.path) && target.includes('/testing/')
  if (!target.endsWith('/index.ts') && !isTestHelperImport) {
    return `cross-unit imports must go through index.ts (${targetUnit.id})`
  }
  if (!importPath.startsWith('#') && unit.layer !== 'main') {
    return 'cross-unit imports use #aliases, not relative paths'
  }
  return null
}

export function findDependencyViolations(files: readonly SourceFile[]): DependencyViolation[] {
  const violations: DependencyViolation[] = []
  for (const file of files) {
    const unit = getUnit(file.path)
    if (unit === null) continue
    for (const [, importPath] of file.source.matchAll(IMPORT_SPECIFIER)) {
      const rule = checkImport(file, unit, importPath)
      if (rule) violations.push({ file: file.path, importPath, rule })
    }
  }
  return violations
}
