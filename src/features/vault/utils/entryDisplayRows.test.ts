import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { buildEntryDisplayRows, buildEntryWebsite } from './entryDisplayRows.ts'

const NAMES = {
  username: 'Логін',
  valueLabels: { value: 'Значення', password: 'Пароль', cardNumber: 'Номер картки', privateKey: 'Приватний ключ' },
}

const summarize = (rows: ReturnType<typeof buildEntryDisplayRows>) =>
  rows.map((row) => [row.name, row.value, row.isSecret])

describe('buildEntryDisplayRows', () => {
  it('a sign-in: username, password, then custom fields — one list (the website is not a row)', () => {
    const rows = buildEntryDisplayRows(
      {
        label: 'password',
        username: 'octo',
        value: 's3cret',
        fields: [{ name: 'Recovery', value: 'r3c', isSecret: true }],
      },
      NAMES,
    )
    assert.deepEqual(summarize(rows), [
      ['Логін', 'octo', false],
      ['Пароль', 's3cret', true],
      ['Recovery', 'r3c', true],
    ])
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
})

describe('buildEntryWebsite', () => {
  it('a safe address becomes a link showing its host', () => {
    assert.deepEqual(buildEntryWebsite('github.com/login'), {
      text: 'github.com',
      link: { href: 'https://github.com/login', host: 'github.com' },
    })
  })

  it('anything else stays text, with a password in it masked; nothing when empty', () => {
    assert.deepEqual(buildEntryWebsite('http://admin:S3cret@10.0.0.1 hall'), { text: 'http://admin:•••@10.0.0.1 hall' })
    assert.equal(buildEntryWebsite(''), null)
    assert.equal(buildEntryWebsite(undefined), null)
  })
})
