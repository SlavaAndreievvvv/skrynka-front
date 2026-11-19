import type { EntryRecord } from '#core/api/index.ts'
import {
  readJsonObject,
  readRequiredNumber,
  readRequiredString,
  type JsonObject,
} from '#core/common/index.ts'
import { CIPHER, KDF_ALGORITHM } from '#core/crypto/index.ts'
import { BACKUP_APP, BACKUP_VERSION, type VaultBackup } from '../entities/vaultBackup.ts'
import { InvalidBackupError } from '../errors/backupErrors.ts'

const toMalformed = () => new InvalidBackupError('malformed')
const toNotSkrynka = () => new InvalidBackupError('not-skrynka')

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch (error) {
    throw new InvalidBackupError('not-json', { cause: error })
  }
}

function readBackupEntry(candidate: unknown): EntryRecord {
  const json = readJsonObject(candidate, toMalformed)
  return {
    id: readRequiredString(json, 'id', toMalformed),
    iv: readRequiredString(json, 'iv', toMalformed),
    ciphertext: readRequiredString(json, 'ciphertext', toMalformed),
    createdAt: readRequiredString(json, 'createdAt', toMalformed),
    updatedAt: readRequiredString(json, 'updatedAt', toMalformed),
  }
}

function readBackupEntries(json: JsonObject): EntryRecord[] {
  if (!Array.isArray(json.entries)) throw toMalformed()
  return json.entries.map(readBackupEntry)
}

/** A different KDF or cipher means a format this version cannot decrypt. */
function assertSupportedCrypto(kdfAlgorithm: string, cipher: string): void {
  const isSupported = kdfAlgorithm === KDF_ALGORITHM && cipher === CIPHER
  if (!isSupported) throw new InvalidBackupError('unsupported-version')
}

/**
 * Boundary: a backup file is untrusted input. Checks the whole shape; the KDF
 * parameter bounds are enforced later by deriveKeys (a hostile file cannot
 * weaken or stall key derivation). Unknown fields are dropped.
 */
export function parseBackup(text: string): VaultBackup {
  const json = readJsonObject(parseJson(text), toNotSkrynka)
  if (json.app !== BACKUP_APP) throw toNotSkrynka()
  if (json.version !== BACKUP_VERSION) throw new InvalidBackupError('unsupported-version')

  const kdf = readJsonObject(json.kdf, toMalformed)
  const kdfAlgorithm = readRequiredString(kdf, 'algorithm', toMalformed)
  const cipher = readRequiredString(json, 'cipher', toMalformed)
  assertSupportedCrypto(kdfAlgorithm, cipher)

  return {
    app: BACKUP_APP,
    version: BACKUP_VERSION,
    exportedAt: readRequiredString(json, 'exportedAt', toMalformed),
    email: readRequiredString(json, 'email', toMalformed),
    kdf: {
      algorithm: kdfAlgorithm,
      salt: readRequiredString(kdf, 'salt', toMalformed),
      iterations: readRequiredNumber(kdf, 'iterations', toMalformed),
    },
    cipher,
    entries: readBackupEntries(json),
  }
}
