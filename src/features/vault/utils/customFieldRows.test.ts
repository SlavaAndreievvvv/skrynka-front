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
  toCustomFields,
  updateRow,
} from './customFieldRows.ts'

function createCounter() {
  let rowId = 100
  return () => ++rowId
}

const FIELD_NAMES = {
  value: 'Значення',
  login: 'Логін',
  password: 'Пароль',
  cardNumber: 'Номер картки',
  cardholder: 'Власник',
  expiry: 'Термін дії',
  cvv: 'CVV',
  pin: 'PIN',
  networkName: 'Назва мережі',
  privateKey: 'Приватний ключ',
  publicKey: 'Публічний ключ',
  host: 'Хост',
}

const namesOf = (rows: { name: string }[]) => rows.map((row) => row.name)

describe('custom field rows', () => {
  it('add, update and remove work by row id and keep the order', () => {
    const rows = addEmptyRow(addEmptyRow([], 1), 2)
    const updated = updateRow(rows, 2, { name: 'API_KEY', value: 'k' })
    assert.deepEqual(updated[1], { rowId: 2, name: 'API_KEY', value: 'k' })
    assert.deepEqual(removeRow(updated, 1).map((row) => row.rowId), [2])
  })

  it('a template gives named empty slots with unique row ids', () => {
    const rows = buildTemplateRows(getEntryTemplate('card'), FIELD_NAMES, createCounter())
    assert.deepEqual(namesOf(rows), ['Номер картки', 'Власник', 'Термін дії', 'CVV', 'PIN'])
    assert.ok(rows.every((row) => row.value === ''))
    assert.equal(new Set(rows.map((row) => row.rowId)).size, rows.length)
    assert.deepEqual(namesOf(buildTemplateRows(getEntryTemplate('password'), FIELD_NAMES, createCounter())), ['Логін', 'Пароль'])
  })

  it('back to fields: the row id goes, a newer version extra stays', () => {
    const rows = toCustomFieldRows([{ name: 'OTP', value: 'J', extra: { kind: 'totp' } }], createCounter())
    assert.deepEqual(toCustomFields(rows), [{ name: 'OTP', value: 'J', extra: { kind: 'totp' } }])
  })

  it('pasted .env replaces the value of a same-named row and appends the rest', () => {
    const createRowId = createCounter()
    const rows = toCustomFieldRows([{ name: ' PORT ', value: '80' }], createRowId)
    const merged = mergeEnvRows(
      rows,
      [
        { name: 'PORT', value: '3000' },
        { name: 'TOKEN', value: 'abc' },
      ],
      createRowId,
    )
    assert.deepEqual(
      merged.map(({ name, value }) => [name, value]),
      [
        [' PORT ', '3000'],
        ['TOKEN', 'abc'],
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

  it('swaps the untouched slots of the previous template (card → wifi, «Значення» → card)', () => {
    assert.equal(check(cardRows), true)
    assert.equal(check(buildTemplateRows(plain, FIELD_NAMES, createCounter()), plain, card), true)
  })

  it('keeps the rows while the template stays the same (typing "car" → "card " or another plain type)', () => {
    assert.equal(check(cardRows, card, card), false)
    assert.equal(check(buildTemplateRows(plain, FIELD_NAMES, createCounter()), plain, getEntryTemplate('router-2')), false)
  })

  it('never drops a row the user added, renamed or filled', () => {
    assert.equal(check(addEmptyRow(cardRows, 1)), false)
    assert.equal(check(updateRow(cardRows, cardRows[0]?.rowId ?? 0, { name: 'Holder' })), false)
    assert.equal(check(updateRow(cardRows, cardRows[2]?.rowId ?? 0, { value: '1' })), false)
  })
})

describe('getCustomFieldRowFeedback', () => {
  const rows = toCustomFieldRows(
    [
      { name: '', value: 'orphan' },
      { name: 'OK', value: '1' },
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
