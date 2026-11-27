// `npm install` → points git at .githooks/ so every commit runs the checks.
// Silent no-op outside a git checkout (Vercel, CI caches, tarballs): a build must never fail here.
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'

const HOOKS_PATH = '.githooks'

if (existsSync('.git') && !process.env.CI) {
  try {
    execFileSync('git', ['config', 'core.hooksPath', HOOKS_PATH], { stdio: 'ignore' })
  } catch {
    // No git binary: nothing to install.
  }
}
