import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { buildEntryWebsite } from './entryWebsite.ts'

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
