import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { buildEntryLink, maskUrlPassword } from './entryLink.ts'

describe('buildEntryLink', () => {
  it('keeps an http(s) address and shows its host', () => {
    assert.deepEqual(buildEntryLink('https://github.com/login'), {
      href: 'https://github.com/login',
      host: 'github.com',
    })
    assert.deepEqual(buildEntryLink('http://192.168.1.1:8080/admin'), {
      href: 'http://192.168.1.1:8080/admin',
      host: '192.168.1.1:8080',
    })
  })

  it('adds https:// to an address typed without a scheme', () => {
    assert.equal(buildEntryLink('  mail.google.com ')?.href, 'https://mail.google.com/')
    assert.equal(buildEntryLink('localhost:3000')?.href, 'https://localhost:3000/')
    assert.equal(buildEntryLink('192.168.1.1')?.host, '192.168.1.1')
  })

  it('shows a non-Latin domain in punycode (no look-alike letters)', () => {
    assert.equal(buildEntryLink('приклад.укр')?.host, 'xn--80aikifvh.xn--j1amh')
  })

  it('never turns another scheme into a link', () => {
    for (const url of [
      'javascript:alert(1)',
      'JavaScript://%0Aalert(1)',
      'data:text/html,<script>alert(1)</script>',
      'file:///etc/passwd',
      'ftp://example.com',
      'mailto:someone@example.com',
    ]) {
      assert.equal(buildEntryLink(url), null, url)
    }
  })

  it('refuses an address with credentials that hide the real host', () => {
    assert.equal(buildEntryLink('https://github.com@evil.example/login'), null)
    assert.equal(buildEntryLink('user:pass@example.com'), null)
  })

  it('leaves plain text without a link', () => {
    for (const url of [
      undefined,
      '',
      '   ',
      'Gmail',
      '192.168.1.1 — роутер',
      '192.168.1.1\tу вітальні',
      'https://example.com/a b',
      'мій банк',
      'https://exa%20mple.com',
    ]) {
      assert.equal(buildEntryLink(url), null, String(url))
    }
  })
})

describe('maskUrlPassword', () => {
  it('hides the password between user: and @, keeps the rest', () => {
    assert.equal(maskUrlPassword('http://admin:S3cret@192.168.0.1/setup'), 'http://admin:•••@192.168.0.1/setup')
    assert.equal(maskUrlPassword('admin:p@ss@10.0.0.1'), 'admin:•••@10.0.0.1')
    assert.equal(maskUrlPassword('ftp://user:pw@files.example.com'), 'ftp://user:•••@files.example.com')
  })

  it('masks a password with a slash or a space in it', () => {
    assert.equal(maskUrlPassword('http://admin:pa/ss@10.0.0.1'), 'http://admin:•••@10.0.0.1')
    assert.equal(maskUrlPassword('admin:pa ss@10.0.0.1'), 'admin:•••@10.0.0.1')
  })

  it('errs towards masking when unsure (accepted: hiding too much is safe)', () => {
    assert.equal(maskUrlPassword('mailto:support@example.com'), 'mailto:•••@example.com')
    assert.equal(maskUrlPassword('https://example.com:8080/a@b'), 'https://example.com:•••@b')
  })

  it('leaves addresses without a password unchanged', () => {
    for (const url of [
      'https://github.com/login',
      'admin@192.168.1.1',
      'https://example.com/login?next=a:b@c',
      '192.168.1.1 — роутер',
    ]) {
      assert.equal(maskUrlPassword(url), url)
    }
  })
})
