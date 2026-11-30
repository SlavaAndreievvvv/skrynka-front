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
import { getErrorMessage, getMessages } from '#i18n/index.ts'
import {
  buildEntryDraft,
  buildLabelSuggestions,
  getEntryFieldFeedback,
  mapEntryFormError,
  toEntryData,
} from './entryForm.ts'

let rowCounter = 0
const source = { createRowId: () => ++rowCounter, templateFieldNames: getMessages().vault.templateFieldNames }

const entry: VaultEntry = {
  id: '1',
  name: 'Пошта',
  label: 'password',
  fields: [{ name: 'Пароль', value: 's3cr3t' }],
  createdAt: '2026-11-01T00:00:00.000Z',
  updatedAt: '2026-11-01T00:00:00.000Z',
}

describe('buildEntryDraft', () => {
  it('a new entry starts with one empty «Значення» field', () => {
    const draft = buildEntryDraft(null, source)
    assert.deepEqual({ ...draft, fields: draft.fields.map(({ name, value }) => ({ name, value })) }, {
      name: '',
      label: '',
      url: '',
      note: '',
      fields: [{ name: 'Значення', value: '' }],
    })
  })

  it('editing copies the entry; a missing website or note becomes ""', () => {
    const draft = buildEntryDraft(entry, source)
    assert.deepEqual([draft.name, draft.label, draft.url, draft.note], ['Пошта', 'password', '', ''])
    assert.equal(buildEntryDraft({ ...entry, url: 'mail.example.com' }, source).url, 'mail.example.com')
  })

  it('fields become rows with ids, and toEntryData strips the ids again', () => {
    const draft = buildEntryDraft(entry, source)
    assert.equal(typeof draft.fields[0]?.rowId, 'number')
    assert.deepEqual(toEntryData(draft).fields, entry.fields)
  })
})

describe('buildLabelSuggestions', () => {
  it('suggested labels first, then own labels, without duplicates', () => {
    assert.deepEqual(buildLabelSuggestions(['router', 'password']), [...SUGGESTED_LABELS, 'router'])
  })
})

describe('getEntryFieldFeedback', () => {
  const draft = { name: '', label: 'password', url: '', note: '', fields: [{ rowId: 1, name: 'Пароль', value: 's3cr3t' }] }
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

  it('a field-list problem goes above the form (rows show their own live errors)', () => {
    const error = new InvalidEntryError('fields', 'required', { index: 0, part: 'name' })
    assert.deepEqual(mapEntryFormError(error), { fieldErrors: {}, formError: getErrorMessage(error) })
  })

  it('anything else goes above the form', () => {
    const error = new EntryTooLargeError()
    assert.deepEqual(mapEntryFormError(error), { fieldErrors: {}, formError: getErrorMessage(error) })
    assert.deepEqual(mapEntryFormError('boom'), { fieldErrors: {}, formError: getErrorMessage('boom') })
  })
})
