import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { InvalidEntryError } from '../errors/invalidEntryError.ts'
import { CUSTOM_FIELD_LIMITS, findCustomFieldProblems } from './customFields.ts'
import { ENTRY_FIELD_LIMITS, findEntryProblems, validateEntryData } from './vaultEntry.ts'

const field = (name: string, value: string) => ({ name, value })
const DRAFT = { name: 'Gmail', label: 'password', fields: [field('Пароль', 's3cret')] }

const rejectsWith = (draft: Parameters<typeof validateEntryData>[0], expected: [string, string]) =>
  assert.throws(() => validateEntryData(draft), (error: unknown) => {
    assert.ok(error instanceof InvalidEntryError)
    assert.deepEqual([error.field, error.problem], expected)
    return true
  })

describe('validateEntryData', () => {
  it('trims name, label, website, note and field names; field values stay byte-for-byte', () => {
    const entryData = validateEntryData({
      name: '  Gmail ',
      label: ' password ',
      url: ' mail.google.com ',
      note: '  personal ',
      fields: [field(' Пароль ', '  spaced secret  ')],
    })
    assert.deepEqual(entryData, {
      name: 'Gmail',
      label: 'password',
      url: 'mail.google.com',
      note: 'personal',
      fields: [field('Пароль', '  spaced secret  ')],
    })
  })

  it('drops an empty website and note, and rows without a value (an unused template slot)', () => {
    const entryData = validateEntryData({ ...DRAFT, url: ' ', note: '', fields: [field('Логін', ''), ...DRAFT.fields] })
    assert.deepEqual(entryData, DRAFT)
  })

  it('accepts a website that is not a link (it is shown as text)', () => {
    assert.equal(validateEntryData({ ...DRAFT, url: '192.168.1.1 — роутер' }).url, '192.168.1.1 — роутер')
  })

  it('requires a name, a type and at least one filled field', () => {
    rejectsWith({ ...DRAFT, name: '   ' }, ['name', 'required'])
    rejectsWith({ ...DRAFT, label: '' }, ['label', 'required'])
    rejectsWith({ ...DRAFT, fields: [] }, ['fields', 'required'])
    rejectsWith({ ...DRAFT, fields: [field('Пароль', '')] }, ['fields', 'required'])
  })

  it('accepts each text field exactly at its limit (counted in code points) and rejects one over it', () => {
    const emoji = '🔐' // 2 UTF-16 units, 1 code point
    assert.doesNotThrow(() =>
      validateEntryData({
        ...DRAFT,
        name: emoji.repeat(ENTRY_FIELD_LIMITS.name),
        label: 'x'.repeat(ENTRY_FIELD_LIMITS.label),
        url: 'x'.repeat(ENTRY_FIELD_LIMITS.url),
        note: 'x'.repeat(ENTRY_FIELD_LIMITS.note),
      }),
    )
    for (const textField of ['name', 'label', 'url', 'note'] as const) {
      rejectsWith({ ...DRAFT, [textField]: 'x'.repeat(ENTRY_FIELD_LIMITS[textField] + 1) }, [textField, 'too-long'])
    }
  })

  it('a value needs a field name; names and values have limits — the error points at the row', () => {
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

  it('the error names the field but never carries its content', () => {
    const secret = 'S'.repeat(CUSTOM_FIELD_LIMITS.value + 1)
    assert.throws(() => validateEntryData({ ...DRAFT, fields: [field('Пароль', secret)] }), (error: unknown) => {
      assert.ok(error instanceof Error)
      assert.doesNotMatch(error.message, /SSSS/)
      return true
    })
  })
})

describe('findEntryProblems', () => {
  it('a valid draft has no problems (an empty note and website are fine)', () => {
    assert.deepEqual(findEntryProblems({ ...DRAFT, note: '   ', url: '' }), {})
  })

  it('reports every field at once, not just the first', () => {
    const problems = findEntryProblems({ name: '  ', label: '', fields: [], note: 'x'.repeat(ENTRY_FIELD_LIMITS.note + 1) })
    assert.deepEqual(problems, { name: 'required', label: 'required', fields: 'required', note: 'too-long' })
  })

  it('allows at most CUSTOM_FIELD_LIMITS.count filled fields', () => {
    const fields = Array.from({ length: CUSTOM_FIELD_LIMITS.count + 1 }, (_, index) => field(`F${index}`, 'v'))
    assert.equal(findEntryProblems({ ...DRAFT, fields }).fields, 'too-many')
    assert.equal(findEntryProblems({ ...DRAFT, fields: fields.slice(1) }).fields, undefined)
  })

  it('row problems come one by one, indexed like the rows on screen', () => {
    assert.deepEqual(findCustomFieldProblems([field('', 'a'), field('ok', 'b'), field('', '')]), [
      { index: 0, part: 'name', problem: 'required' },
    ])
  })

  it('agrees with validateEntryData: it throws exactly when problems are found', () => {
    const drafts = [DRAFT, { ...DRAFT, name: '' }, { ...DRAFT, fields: [] }]
    for (const draft of drafts) {
      const hasProblems = Object.keys(findEntryProblems(draft)).length > 0
      if (hasProblems) assert.throws(() => validateEntryData(draft), InvalidEntryError)
      else assert.doesNotThrow(() => validateEntryData(draft))
    }
  })
})
