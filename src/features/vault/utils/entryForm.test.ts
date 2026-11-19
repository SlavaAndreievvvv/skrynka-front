import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { EntryTooLargeError, InvalidEntryError, SUGGESTED_LABELS, type VaultEntry } from '#core/vault/index.ts'
import { getErrorMessage } from '#i18n/index.ts'
import { buildEntryDraft, buildLabelSuggestions, EMPTY_ENTRY_DRAFT, mapEntryFormError } from './entryForm.ts'

const entry: VaultEntry = {
  id: '1',
  name: 'Пошта',
  label: 'password',
  value: 's3cr3t',
  createdAt: '2026-11-01T00:00:00.000Z',
  updatedAt: '2026-11-01T00:00:00.000Z',
}

describe('buildEntryDraft', () => {
  it('a new entry starts empty', () => {
    assert.deepEqual(buildEntryDraft(null), { name: '', label: '', value: '', note: '' })
    assert.equal(buildEntryDraft(null), EMPTY_ENTRY_DRAFT)
  })

  it('editing copies the fields; a missing note becomes ""', () => {
    assert.deepEqual(buildEntryDraft(entry), { name: 'Пошта', label: 'password', value: 's3cr3t', note: '' })
    assert.equal(buildEntryDraft({ ...entry, note: 'робоча' }).note, 'робоча')
  })
})

describe('buildLabelSuggestions', () => {
  it('suggested labels first, then own labels, without duplicates', () => {
    assert.deepEqual(buildLabelSuggestions(['wifi', 'password']), [...SUGGESTED_LABELS, 'wifi'])
  })
})

describe('mapEntryFormError', () => {
  it('a validation problem lands next to its field', () => {
    const error = new InvalidEntryError('name', 'required')
    assert.deepEqual(mapEntryFormError(error), { fieldErrors: { name: getErrorMessage(error) } })
  })

  it('anything else goes above the form', () => {
    const error = new EntryTooLargeError()
    assert.deepEqual(mapEntryFormError(error), { fieldErrors: {}, formError: getErrorMessage(error) })
    assert.deepEqual(mapEntryFormError('boom'), { fieldErrors: {}, formError: getErrorMessage('boom') })
  })
})
