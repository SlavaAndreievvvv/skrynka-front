import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { buildEnvFile, parseEnvFile } from './envFile.ts'

const secret = (name: string, value: string) => ({ name, value, isSecret: true })

describe('parseEnvFile (dotenv rules)', () => {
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

  it("'…' and `…` are literal; \"…\" expands only \\n and \\r; whitespace inside quotes is kept", () => {
    const envText = ["A='raw \\n # kept'", 'B=`it\'s "both"`', 'C="line\\nnext \\t \\\\ end"', 'D="  spaced  "  '].join('\n')
    assert.deepEqual(parseEnvFile(envText), [
      secret('A', 'raw \\n # kept'),
      secret('B', 'it\'s "both"'),
      secret('C', 'line\nnext \\t \\\\ end'),
      secret('D', '  spaced  '),
    ])
  })

  it('an escaped double quote does not close the value and stays as written (as in dotenv)', () => {
    assert.deepEqual(parseEnvFile('A="say \\"hi\\""'), [secret('A', 'say \\"hi\\"')])
  })

  it('reads a quoted value that spans lines (a PEM key) and continues after it', () => {
    const envText = ['KEY="-----BEGIN-----', 'abc', '-----END-----"', 'NEXT=1'].join('\n')
    assert.deepEqual(parseEnvFile(envText), [secret('KEY', '-----BEGIN-----\nabc\n-----END-----'), secret('NEXT', '1')])
  })

  it('an unclosed quote stays on its line and never swallows the next variables', () => {
    assert.deepEqual(parseEnvFile("PASS='abc\nAPI_KEY=xyz"), [secret('PASS', "'abc"), secret('API_KEY', 'xyz')])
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
  it('writes safe values plainly and quotes the rest with a quote the value does not contain', () => {
    const envText = buildEnvFile([
      secret('A', 'plain'),
      secret('B', 'two words'),
      secret('C', 'a #b'),
      secret('D', ''),
      secret('E', "it's here"),
      secret('F', 'C:\\path\\n'),
    ])
    assert.equal(envText, "A=plain\nB='two words'\nC='a #b'\nD=\nE=`it's here`\nF=C:\\path\\n\n")
  })

  it('turns field names into valid keys and skips unnamed rows', () => {
    assert.equal(buildEnvFile([secret('  ', 'x'), secret(' Expiry date ', '08/29'), secret('a=b', '1')]), 'Expiry_date=08/29\na_b=1\n')
  })

  it('round-trips through parseEnvFile unchanged', () => {
    const fields = [
      secret('MULTILINE', '-----BEGIN-----\nabc\n-----END-----'),
      secret('QUOTES', 'say "hi" and \'bye\''),
      secret('BACKSLASH', 'C:\\path\\n'),
      secret('TABS', 'a\tb'),
      secret('HASH', ' #lead'),
      secret('URL', 'postgres://u:p@h/db?x=1'),
      secret('LEADING_QUOTE', '"quoted"'),
    ]
    assert.deepEqual(parseEnvFile(buildEnvFile(fields)), fields)
  })
})
