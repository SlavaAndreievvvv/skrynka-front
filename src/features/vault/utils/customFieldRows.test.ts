import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { findCustomFieldProblems, getEntryTemplate } from '#core/vault/index.ts'
import {
  addEmptyRow,
  buildTemplateRows,
  getCustomFieldRowFeedback,
  mergeEnvRows,
  removeRow,
  toCustomFieldRows,
  updateRow,
} from './customFieldRows.ts'

function createCounter() {
  let rowId = 100
  return () => ++rowId
}

const FIELD_NAMES = {
  cardholder: 'Власник',
  expiry: 'Термін дії',
  cvv: 'CVV',
  pin: 'PIN',
  networkName: 'Назва мережі',
  publicKey: 'Публічний ключ',
  host: 'Хост',
}

describe('custom field rows', () => {
  it('add, update and remove work by row id and keep the order', () => {
    const rows = addEmptyRow(addEmptyRow([], 1), 2)
    const updated = updateRow(rows, 2, { name: 'API_KEY', isSecret: true })
    assert.deepEqual(updated[1], { rowId: 2, name: 'API_KEY', value: '', isSecret: true })
    assert.deepEqual(removeRow(updated, 1).map((row) => row.rowId), [2])
  })

  it('a card template gives named empty slots, CVV and PIN secret', () => {
    const rows = buildTemplateRows(getEntryTemplate('card'), FIELD_NAMES, createCounter())
    assert.deepEqual(
      rows.map(({ name, value, isSecret }) => [name, value, isSecret]),
      [
        ['Власник', '', false],
        ['Термін дії', '', false],
        ['CVV', '', true],
        ['PIN', '', true],
      ],
    )
    assert.equal(new Set(rows.map((row) => row.rowId)).size, rows.length)
  })

  it('pasted .env replaces the value of a same-named row (made secret) and appends the rest', () => {
    const createRowId = createCounter()
    const rows = toCustomFieldRows([{ name: ' PORT ', value: '80', isSecret: false }], createRowId)
    const merged = mergeEnvRows(
      rows,
      [
        { name: 'PORT', value: '3000', isSecret: true },
        { name: 'TOKEN', value: 'abc', isSecret: true },
      ],
      createRowId,
    )
    assert.deepEqual(
      merged.map(({ name, value, isSecret }) => [name, value, isSecret]),
      [
        [' PORT ', '3000', true],
        ['TOKEN', 'abc', true],
      ],
    )
    assert.equal(merged[0]?.rowId, rows[0]?.rowId)
  })
})

describe('getCustomFieldRowFeedback', () => {
  const rows = toCustomFieldRows(
    [
      { name: '', value: 'orphan', isSecret: false },
      { name: 'OK', value: '1', isSecret: false },
    ],
    createCounter(),
  )
  const problems = findCustomFieldProblems(rows)
  const [orphan] = rows

  it('a row stays silent until the user has left it', () => {
    assert.equal(getCustomFieldRowFeedback(rows, problems, new Set()).size, 0)
  })

  it('a touched row shows its problem by row id', () => {
    assert.ok(orphan)
    const feedback = getCustomFieldRowFeedback(rows, problems, new Set([orphan.rowId]))
    assert.deepEqual(feedback.get(orphan.rowId), { nameProblem: 'required' })
  })
})
