import { deriveKeys, type DerivedKeys } from '../services/derive-keys.ts'
import { VECTOR_V1 } from './vector-v1.ts'

let cached: Promise<DerivedKeys> | undefined

/** Keys of the shared vector, derived once per test file (600k PBKDF2 iterations are slow). */
export function vectorKeys(): Promise<DerivedKeys> {
  cached ??= deriveKeys(VECTOR_V1.password, VECTOR_V1)
  return cached
}
