import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { InvalidEntryError } from '../errors/invalidEntryError.ts'
import { CUSTOM_FIELD_LIMITS, findCustomFieldProblems } from './customFields.ts'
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

  it('trims username and website, keeps them only when filled in', () => {
    assert.deepEqual(validateEntryData({ ...DRAFT, username: ' me@example.com ', url: ' github.com ' }), {
      ...DRAFT,
      username: 'me@example.com',
      url: 'github.com',
    })
    const entryData = validateEntryData({ ...DRAFT, username: '  ', url: '' })
    assert.equal('username' in entryData, false)
    assert.equal('url' in entryData, false)
  })

  it('accepts a website that is not a link (it is shown as text)', () => {
    assert.equal(validateEntryData({ ...DRAFT, url: '192.168.1.1 — роутер' }).url, '192.168.1.1 — роутер')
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
        username: 'x'.repeat(ENTRY_FIELD_LIMITS.username),
        url: 'x'.repeat(ENTRY_FIELD_LIMITS.url),
      }),
    )
  })

  it('rejects any field over its limit', () => {
    rejectsWith({ ...DRAFT, name: 'x'.repeat(ENTRY_FIELD_LIMITS.name + 1) }, 'name', 'too-long')
    rejectsWith({ ...DRAFT, label: 'x'.repeat(ENTRY_FIELD_LIMITS.label + 1) }, 'label', 'too-long')
    rejectsWith({ ...DRAFT, value: 'x'.repeat(ENTRY_FIELD_LIMITS.value + 1) }, 'value', 'too-long')
    rejectsWith({ ...DRAFT, note: 'x'.repeat(ENTRY_FIELD_LIMITS.note + 1) }, 'note', 'too-long')
    rejectsWith({ ...DRAFT, username: 'x'.repeat(ENTRY_FIELD_LIMITS.username + 1) }, 'username', 'too-long')
    rejectsWith({ ...DRAFT, url: 'x'.repeat(ENTRY_FIELD_LIMITS.url + 1) }, 'url', 'too-long')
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

describe('custom fields', () => {
  const field = (name: string, value: string, isSecret = false) => ({ name, value, isSecret })

  it('keeps filled rows (names trimmed, values byte-for-byte) and drops rows without a value', () => {
    const entryData = validateEntryData({
      ...DRAFT,
      fields: [field(' Власник ', 'IVAN'), field('PIN', ''), field('', ''), field('CVV', ' 123 ', true)],
    })
    assert.deepEqual(entryData.fields, [field('Власник', 'IVAN'), field('CVV', ' 123 ', true)])
    assert.equal('fields' in validateEntryData({ ...DRAFT, fields: [field('PIN', '')] }), false)
  })

  it('a value needs a name; names and values have limits — the error points at the row', () => {
    const rejectsRow = (fields: ReturnType<typeof field>[], [index, part, problem]: [number, string, string]) =>
      assert.throws(() => validateEntryData({ ...DRAFT, fields }), (error: unknown) => {
        assert.ok(error instanceof InvalidEntryError)
        assert.deepEqual([error.field, error.problem, error.customField], ['fields', problem, { index, part }])
        return true
      })
    rejectsRow([field('A', '1'), field('  ', 'orphan')], [1, 'name', 'required'])
    rejectsRow([field('x'.repeat(CUSTOM_FIELD_LIMITS.name + 1), '1')], [0, 'name', 'too-long'])
    rejectsRow([field('A', 'x'.repeat(CUSTOM_FIELD_LIMITS.value + 1))], [0, 'value', 'too-long'])
  })

  it('reports every row problem at once, indexed like the rows on screen', () => {
    assert.deepEqual(findCustomFieldProblems([field('', 'a'), field('ok', 'b'), field('', '')]), [
      { index: 0, part: 'name', problem: 'required' },
    ])
  })

  it('allows at most CUSTOM_FIELD_LIMITS.count filled rows', () => {
    const fields = Array.from({ length: CUSTOM_FIELD_LIMITS.count + 1 }, (_, index) => field(`F${index}`, 'v'))
    assert.equal(findEntryProblems({ ...DRAFT, fields }).fields, 'too-many')
    assert.equal(findEntryProblems({ ...DRAFT, fields: fields.slice(1) }).fields, undefined)
  })

  it('env has no main value but needs at least one filled field', () => {
    const env = { name: 'App', label: 'env', value: '' }
    assert.deepEqual(findEntryProblems(env), { fields: 'required' })
    assert.deepEqual(findEntryProblems({ ...env, fields: [field('A', '', true)] }), { fields: 'required' })
    assert.deepEqual(validateEntryData({ ...env, fields: [field('A', '1', true)] }).fields, [field('A', '1', true)])
  })

  it('every other type still requires the main value', () => {
    assert.equal(findEntryProblems({ ...DRAFT, label: 'card', value: '', fields: [field('CVV', '1')] }).value, 'required')
  })
})
