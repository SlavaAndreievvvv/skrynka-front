import type { Vault } from '#core/vault/index.ts'

/** Fresh ciphertext + KDF metadata from the server; nothing is decrypted. */
export type BackupSource = Pick<Vault, 'exportBackup'>
