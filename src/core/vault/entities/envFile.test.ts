import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { buildEnvFile, parseEnvFile } from './envFile.ts'

const secret = (name: string, value: string) => ({ name, value, isSecret: true })

describe('parseEnvFile', () => {
  it('reads KEY=value lines as secret fields, in order', () => {
    assert.deepEqual(parseEnvFile('DATABASE_URL=postgres://db\nPORT=3000\n'), [
      secret('DATABASE_URL', 'postgres://db'),
      secret('PORT', '3000'),
    ])
  })

  it('skips blank lines, comments, lines without = and an empty key', () => {
    const envText = ['# database', '', '   ', 'JUST TEXT', '=no-key', 'A=1'].join('\n')
    assert.deepEqual(parseEnvFile(envText), [secret('A', '1')])
  })

  it('understands export, spaces around =, CRLF and an empty value', () => {
    assert.deepEqual(parseEnvFile('export TOKEN = abc\r\nEMPTY=\r\n'), [secret('TOKEN', 'abc'), secret('EMPTY', '')])
  })

  it('cuts an inline comment only after whitespace', () => {
    assert.deepEqual(parseEnvFile('A=value # note\nB=pa#ss'), [secret('A', 'value'), secret('B', 'pa#ss')])
  })

  it('reads quoted values: escapes in double quotes, literal single quotes, # and spaces inside', () => {
    const envText = ['A="line\\nnext \\"q\\" # not a comment"', "B='raw \\n # kept'", 'C="  spaced  "'].join('\n')
    assert.deepEqual(parseEnvFile(envText), [
      secret('A', 'line\nnext "q" # not a comment'),
      secret('B', 'raw \\n # kept'),
      secret('C', '  spaced  '),
    ])
  })

  it('reads a quoted value that spans lines (a PEM key) and continues after it', () => {
    const envText = ['KEY="-----BEGIN-----', 'abc', '-----END-----"', 'NEXT=1'].join('\n')
    assert.deepEqual(parseEnvFile(envText), [secret('KEY', '-----BEGIN-----\nabc\n-----END-----'), secret('NEXT', '1')])
  })

  it('a repeated key keeps its first position and its last value', () => {
    assert.deepEqual(parseEnvFile('A=1\nB=2\nA=3'), [secret('A', '3'), secret('B', '2')])
  })

  it('returns nothing for text without variables', () => {
    assert.deepEqual(parseEnvFile(''), [])
    assert.deepEqual(parseEnvFile('# only a comment'), [])
  })
})

describe('buildEnvFile', () => {
  it('writes simple values as is and quotes the ones that need it', () => {
    const envText = buildEnvFile([secret('A', 'plain'), secret('B', 'two words'), secret('C', 'a#b'), secret('D', '')])
    assert.equal(envText, 'A=plain\nB="two words"\nC="a#b"\nD=\n')
  })

  it('skips rows without a name', () => {
    assert.equal(buildEnvFile([secret('  ', 'x'), secret(' A ', '1')]), 'A=1\n')
  })

  it('round-trips through parseEnvFile unchanged', () => {
    const fields = [
      secret('MULTILINE', '-----BEGIN-----\nabc\n-----END-----'),
      secret('QUOTES', 'say "hi" and \'bye\''),
      secret('BACKSLASH', 'C:\\path\\n'),
      secret('TABS', 'a\tb'),
      secret('HASH', ' #lead'),
      secret('URL', 'postgres://u:p@h/db?x=1'),
    ]
    assert.deepEqual(parseEnvFile(buildEnvFile(fields)), fields)
  })
})
