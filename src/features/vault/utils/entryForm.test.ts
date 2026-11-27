import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  EntryTooLargeError,
  findEntryProblems,
  InvalidEntryError,
  SUGGESTED_LABELS,
  type EntryField,
  type VaultEntry,
} from '#core/vault/index.ts'
import { getErrorMessage } from '#i18n/index.ts'
import {
  buildEntryDraft,
  buildLabelSuggestions,
  EMPTY_ENTRY_DRAFT,
  getEntryFieldFeedback,
  mapEntryFormError,
} from './entryForm.ts'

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
    assert.deepEqual(buildEntryDraft(null), { name: '', label: '', username: '', url: '', value: '', note: '' })
    assert.equal(buildEntryDraft(null), EMPTY_ENTRY_DRAFT)
  })

  it('editing copies the fields; a missing note becomes ""', () => {
    assert.deepEqual(buildEntryDraft(entry), {
      name: 'Пошта',
      label: 'password',
      username: '',
      url: '',
      value: 's3cr3t',
      note: '',
    })
    assert.deepEqual(buildEntryDraft({ ...entry, username: 'me', url: 'mail.example.com' }), {
      name: 'Пошта',
      label: 'password',
      username: 'me',
      url: 'mail.example.com',
      value: 's3cr3t',
      note: '',
    })
    assert.equal(buildEntryDraft({ ...entry, note: 'робоча' }).note, 'робоча')
  })
})

describe('buildLabelSuggestions', () => {
  it('suggested labels first, then own labels, without duplicates', () => {
    assert.deepEqual(buildLabelSuggestions(['wifi', 'password']), [...SUGGESTED_LABELS, 'wifi'])
  })
})

describe('getEntryFieldFeedback', () => {
  const draft = { name: '', label: 'password', username: '', url: '', value: 's3cr3t', note: '' }
  const touched = new Set<EntryField>(['name', 'label', 'note'])
  const check = (field: EntryField, fieldDraft = draft, touchedFields = touched) =>
    getEntryFieldFeedback({ field, draft: fieldDraft, problems: findEntryProblems(fieldDraft), touchedFields })

  it('an untouched field stays neutral, even with a problem', () => {
    assert.deepEqual(check('name', draft, new Set()), { problem: undefined, isValid: false })
  })

  it('a touched field shows its problem, or that it is valid', () => {
    assert.deepEqual(check('name'), { problem: 'required', isValid: false })
    assert.deepEqual(check('label'), { problem: undefined, isValid: true })
  })

  it('the error disappears as soon as the draft is fixed', () => {
    assert.deepEqual(check('name', { ...draft, name: 'Пошта' }), { problem: undefined, isValid: true })
  })

  it('an empty optional note is neither an error nor green', () => {
    assert.deepEqual(check('note'), { problem: undefined, isValid: false })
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
