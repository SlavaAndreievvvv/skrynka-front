import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { buildEntryDisplayRows } from './entryDisplayRows.ts'

const NAMES = {
  username: 'Логін',
  url: 'Сайт',
  valueLabels: { value: 'Значення', password: 'Пароль', cardNumber: 'Номер картки', privateKey: 'Приватний ключ' },
}

const summarize = (rows: ReturnType<typeof buildEntryDisplayRows>) =>
  rows.map((row) => [row.name, row.value, row.isSecret])

describe('buildEntryDisplayRows', () => {
  it('a sign-in: username, password, website, then custom fields — one list', () => {
    const rows = buildEntryDisplayRows(
      {
        label: 'password',
        username: 'octo',
        value: 's3cret',
        url: 'github.com/login',
        fields: [{ name: 'Recovery', value: 'r3c', isSecret: true }],
      },
      NAMES,
    )
    assert.deepEqual(summarize(rows), [
      ['Логін', 'octo', false],
      ['Пароль', 's3cret', true],
      ['Сайт', 'github.com', false],
      ['Recovery', 'r3c', true],
    ])
    assert.equal(rows[2]?.link?.href, 'https://github.com/login')
    assert.deepEqual(new Set(rows.map((row) => row.key)).size, rows.length)
  })

  it('shows only what is filled in (a card has no empty username or website)', () => {
    const rows = buildEntryDisplayRows({ label: 'card', value: '4242 4242 4242 4242' }, NAMES)
    assert.deepEqual(summarize(rows), [['Номер картки', '4242 4242 4242 4242', true]])
    assert.equal(rows[0]?.hiddenText, '•••• 4242')
  })

  it('env has only its variables', () => {
    const rows = buildEntryDisplayRows({ label: 'env', value: '', fields: [{ name: 'PORT', value: '3000', isSecret: true }] }, NAMES)
    assert.deepEqual(summarize(rows), [['PORT', '3000', true]])
  })

  it('a website is opened, not copied; one that is not a safe link stays text with its password masked', () => {
    const [row] = buildEntryDisplayRows({ label: 'router', value: '', url: 'http://admin:S3cret@10.0.0.1 hall' }, NAMES)
    assert.deepEqual([row?.value, row?.link, row?.isCopyable], ['http://admin:•••@10.0.0.1 hall', undefined, false])
  })
})
