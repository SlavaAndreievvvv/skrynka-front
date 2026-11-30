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
  toEntryData,
} from './entryForm.ts'

let rowCounter = 0
const createRowId = () => ++rowCounter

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
    assert.deepEqual(buildEntryDraft(null, createRowId), {
      name: '',
      label: '',
      username: '',
      url: '',
      value: '',
      note: '',
      fields: [],
    })
    assert.equal(buildEntryDraft(null, createRowId), EMPTY_ENTRY_DRAFT)
  })

  it('editing copies the fields; a missing note becomes ""', () => {
    assert.deepEqual(buildEntryDraft(entry, createRowId), {
      name: 'Пошта',
      label: 'password',
      username: '',
      url: '',
      value: 's3cr3t',
      note: '',
      fields: [],
    })
    const withLogin = buildEntryDraft({ ...entry, username: 'me', url: 'mail.example.com' }, createRowId)
    assert.deepEqual([withLogin.username, withLogin.url], ['me', 'mail.example.com'])
    assert.equal(buildEntryDraft({ ...entry, note: 'робоча' }, createRowId).note, 'робоча')
  })

  it('custom fields become rows with ids, and toEntryData strips the ids again', () => {
    const fields = [{ name: 'PIN', value: '1234', isSecret: true }]
    const draft = buildEntryDraft({ ...entry, fields }, createRowId)
    assert.equal(typeof draft.fields[0]?.rowId, 'number')
    assert.deepEqual(toEntryData(draft).fields, fields)
  })
})

describe('buildLabelSuggestions', () => {
  it('suggested labels first, then own labels, without duplicates', () => {
    assert.deepEqual(buildLabelSuggestions(['router', 'password']), [...SUGGESTED_LABELS, 'router'])
  })
})

describe('getEntryFieldFeedback', () => {
  const draft = { name: '', label: 'password', username: '', url: '', value: 's3cr3t', note: '', fields: [] }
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

  it('a custom field problem goes above the form (rows show their own live errors)', () => {
    const error = new InvalidEntryError('fields', 'required', { index: 0, part: 'name' })
    assert.deepEqual(mapEntryFormError(error), { fieldErrors: {}, formError: getErrorMessage(error) })
  })

  it('anything else goes above the form', () => {
    const error = new EntryTooLargeError()
    assert.deepEqual(mapEntryFormError(error), { fieldErrors: {}, formError: getErrorMessage(error) })
    assert.deepEqual(mapEntryFormError('boom'), { fieldErrors: {}, formError: getErrorMessage('boom') })
  })
})
