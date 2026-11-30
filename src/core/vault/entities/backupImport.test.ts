import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { findNewEntries, isSameKdf, splitIntoBatches } from './backupImport.ts'
import { buildBackup } from './vaultBackup.ts'

const KDF = { kdfSalt: 'AAECAwQFBgcICQoLDA0ODw==', kdfIterations: 600_000 }
const backupWith = (kdf: typeof KDF) =>
  buildBackup({ email: 'a@b.co', kdf, entryRecords: [], exportedAt: new Date(0) })

describe('isSameKdf', () => {
  it('needs both the salt and the iteration count to match', () => {
    assert.equal(isSameKdf(backupWith(KDF), KDF), true)
    assert.equal(isSameKdf(backupWith({ ...KDF, kdfSalt: 'ZZECAwQFBgcICQoLDA0ODw==' }), KDF), false)
    assert.equal(isSameKdf(backupWith({ ...KDF, kdfIterations: 700_000 }), KDF), false)
  })
})

describe('findNewEntries', () => {
  const mail = { name: 'Пошта', label: 'password', fields: [{ name: 'Пароль', value: 's3cret' }] }

  it('skips entries already in the vault and repeats inside the backup', () => {
    const github = { name: 'GitHub', label: 'token', fields: [{ name: 'Токен', value: 'ghp_x' }], note: 'work' }
    const { newEntries, duplicateCount } = findNewEntries([mail, github, github], [mail])
    assert.deepEqual(newEntries, [github])
    assert.equal(duplicateCount, 2)
  })

  it('a missing note equals an empty one; any other difference makes a new entry', () => {
    assert.equal(findNewEntries([{ ...mail, note: '' }], [mail]).duplicateCount, 1)
    for (const changed of [
      { ...mail, fields: [{ name: 'Пароль', value: 's3cret ' }] },
      { ...mail, fields: [{ name: 'PIN', value: 's3cret' }] },
      { ...mail, label: 'pin' },
      { ...mail, note: 'x' },
      { ...mail, url: 'mail.example.com' },
    ]) {
      assert.equal(findNewEntries([changed], [mail]).newEntries.length, 1)
    }
  })
})

describe('splitIntoBatches', () => {
  const payload = (size: number) => ({ iv: 'A'.repeat(16), ciphertext: 'B'.repeat(size) })

  it('keeps order and respects the count limit', () => {
    const payloads = Array.from({ length: 5 }, (_, index) => ({ iv: String(index), ciphertext: 'x' }))
    const batches = splitIntoBatches(payloads, { maxCount: 2, maxBytes: 1_000_000 })
    assert.deepEqual(batches.map((batch) => batch.length), [2, 2, 1])
    assert.deepEqual(batches.flat(), payloads)
  })

  it('respects the byte limit, and a single big payload still gets its own batch', () => {
    const batches = splitIntoBatches([payload(400), payload(400), payload(900)], { maxCount: 500, maxBytes: 1_000 })
    assert.deepEqual(batches.map((batch) => batch.length), [2, 1])
  })

  it('the default limits fit the server: ≤ 500 entries and ≤ 3 MB per batch', () => {
    const batches = splitIntoBatches(Array.from({ length: 1_200 }, () => payload(10_000)))
    for (const batch of batches) {
      assert.ok(batch.length <= 500)
      assert.ok(JSON.stringify({ entries: batch }).length <= 3_100_000)
    }
    assert.equal(batches.flat().length, 1_200)
  })

  it('nothing to import → no batches', () => {
    assert.deepEqual(splitIntoBatches([]), [])
  })
})
