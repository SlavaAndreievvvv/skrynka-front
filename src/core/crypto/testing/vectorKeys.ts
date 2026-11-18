import { deriveKeys, type DerivedKeys } from '../services/deriveKeys.ts'
import { VECTOR_V1 } from './vectorV1.ts'

let cached: Promise<DerivedKeys> | undefined

/** Keys of the shared vector, derived once per test file (600k PBKDF2 iterations are slow). */
export function vectorKeys(): Promise<DerivedKeys> {
  cached ??= deriveKeys(VECTOR_V1.password, VECTOR_V1)
  return cached
}
