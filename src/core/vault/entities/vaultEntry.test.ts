import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { InvalidEntryError } from '../errors/invalidEntryError.ts'
import { ENTRY_FIELD_LIMITS, findEntryProblems, validateEntryData } from './vaultEntry.ts'

const DRAFT = { name: 'Gmail', label: 'password', value: 's3cret' }

const rejectsWith = (draft: Parameters<typeof validateEntryData>[0], field: string, problem: string) =>
  assert.throws(() => validateEntryData(draft), (error: unknown) => {
    assert.ok(error instanceof InvalidEntryError)
    assert.equal(error.field, field)
    assert.equal(error.problem, problem)
    return true
  })

describe('validateEntryData', () => {
  it('trims name, label and note but keeps the value byte-for-byte', () => {
    const entryData = validateEntryData({
      name: '  Gmail ',
      label: ' password ',
      value: '  spaced secret  ',
      note: '  personal ',
    })
    assert.deepEqual(entryData, {
      name: 'Gmail',
      label: 'password',
      value: '  spaced secret  ',
      note: 'personal',
    })
  })

  it('drops an empty or whitespace-only note', () => {
    assert.deepEqual(validateEntryData({ ...DRAFT, note: '   ' }), DRAFT)
    assert.equal('note' in validateEntryData({ ...DRAFT, note: '' }), false)
  })

  it('requires name, label and value', () => {
    rejectsWith({ ...DRAFT, name: '   ' }, 'name', 'required')
    rejectsWith({ ...DRAFT, label: '' }, 'label', 'required')
    rejectsWith({ ...DRAFT, value: '' }, 'value', 'required')
  })

  it('accepts each field exactly at its limit (counted in code points)', () => {
    const emoji = '🔐' // 2 UTF-16 units, 1 code point
    assert.doesNotThrow(() =>
      validateEntryData({
        name: emoji.repeat(ENTRY_FIELD_LIMITS.name),
        label: 'x'.repeat(ENTRY_FIELD_LIMITS.label),
        value: 'x'.repeat(ENTRY_FIELD_LIMITS.value),
        note: 'x'.repeat(ENTRY_FIELD_LIMITS.note),
      }),
    )
  })

  it('rejects any field over its limit', () => {
    rejectsWith({ ...DRAFT, name: 'x'.repeat(ENTRY_FIELD_LIMITS.name + 1) }, 'name', 'too-long')
    rejectsWith({ ...DRAFT, label: 'x'.repeat(ENTRY_FIELD_LIMITS.label + 1) }, 'label', 'too-long')
    rejectsWith({ ...DRAFT, value: 'x'.repeat(ENTRY_FIELD_LIMITS.value + 1) }, 'value', 'too-long')
    rejectsWith({ ...DRAFT, note: 'x'.repeat(ENTRY_FIELD_LIMITS.note + 1) }, 'note', 'too-long')
  })

  it('the error names the field but never carries its content', () => {
    const secret = 'S'.repeat(ENTRY_FIELD_LIMITS.value + 1)
    assert.throws(() => validateEntryData({ ...DRAFT, value: secret }), (error: unknown) => {
      assert.ok(error instanceof Error)
      assert.doesNotMatch(error.message, /SSSS/)
      return true
    })
  })
})

describe('findEntryProblems', () => {
  it('a valid draft has no problems (an empty note is fine)', () => {
    assert.deepEqual(findEntryProblems(DRAFT), {})
    assert.deepEqual(findEntryProblems({ ...DRAFT, note: '   ' }), {})
  })

  it('reports every field at once, not just the first', () => {
    const problems = findEntryProblems({
      name: '  ',
      label: '',
      value: '',
      note: 'x'.repeat(ENTRY_FIELD_LIMITS.note + 1),
    })
    assert.deepEqual(problems, { name: 'required', label: 'required', value: 'required', note: 'too-long' })
  })

  it('agrees with validateEntryData: it throws exactly when problems are found', () => {
    const drafts = [DRAFT, { ...DRAFT, name: '' }, { ...DRAFT, label: 'x'.repeat(ENTRY_FIELD_LIMITS.label + 1) }]
    for (const draft of drafts) {
      const hasProblems = Object.keys(findEntryProblems(draft)).length > 0
      if (hasProblems) assert.throws(() => validateEntryData(draft), InvalidEntryError)
      else assert.doesNotThrow(() => validateEntryData(draft))
    }
  })
})
