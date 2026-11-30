import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { findCustomFieldProblems, getEntryTemplate } from '#core/vault/index.ts'
import {
  addEmptyRow,
  buildTemplateRows,
  canSwitchTemplateRows,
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
    assert.equal(rows[0]?.isSecret, true, 'a new row starts secret')
    const updated = updateRow(rows, 2, { name: 'Holder', isSecret: false })
    assert.deepEqual(updated[1], { rowId: 2, name: 'Holder', value: '', isSecret: false })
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

describe('canSwitchTemplateRows', () => {
  const card = getEntryTemplate('card')
  const wifi = getEntryTemplate('wifi')
  const plain = getEntryTemplate('router')
  const cardRows = buildTemplateRows(card, FIELD_NAMES, createCounter())
  const check = (rows: typeof cardRows, previousTemplate = card, nextTemplate = wifi) =>
    canSwitchTemplateRows({ rows, previousTemplate, nextTemplate, fieldNames: FIELD_NAMES })

  it('swaps the untouched slots of the previous template (card → wifi, empty → card)', () => {
    assert.equal(check(cardRows), true)
    assert.equal(check([], plain, card), true)
  })

  it('keeps the rows while the template stays the same (typing "car" → "card " or another plain type)', () => {
    assert.equal(check(cardRows, card, card), false)
    assert.equal(check([], plain, getEntryTemplate('router-2')), false)
  })

  it('never drops a row the user added, renamed or filled', () => {
    assert.equal(check(addEmptyRow(cardRows, 1)), false)
    assert.equal(check(updateRow(cardRows, cardRows[0]?.rowId ?? 0, { name: 'Holder' })), false)
    assert.equal(check(updateRow(cardRows, cardRows[2]?.rowId ?? 0, { value: '1' })), false)
    assert.equal(check(addEmptyRow([], 1), plain, card), false)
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
