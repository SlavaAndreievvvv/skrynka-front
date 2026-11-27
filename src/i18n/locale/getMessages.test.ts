import assert from 'node:assert/strict'
import { afterEach, describe, it } from 'node:test'
import { en } from '../en/index.ts'
import { uk } from '../uk/index.ts'
import { getMessages } from './getMessages.ts'
import { setLocale } from './localeState.ts'

/** Plural forms differ between languages, so they are compared as one leaf. */
const PLURAL_KEY = 'entryCountWords'

/** Every text of a dictionary with its key path (`vault.generator.title`). */
function listTexts(dictionary: object, prefix = ''): [string, unknown][] {
  return Object.entries(dictionary).flatMap(([key, text]): [string, unknown][] => {
    const path = `${prefix}${key}`
    const isGroup = typeof text === 'object' && text !== null && key !== PLURAL_KEY
    return isGroup ? listTexts(text, `${path}.`) : [[path, text]]
  })
}

const listKeyPaths = (dictionary: object) => listTexts(dictionary).map(([path]) => path).sort()

describe('getMessages', () => {
  afterEach(() => setLocale('uk'))

  it('returns the dictionary of the current language', () => {
    assert.equal(getMessages(), uk)
    setLocale('en')
    assert.equal(getMessages(), en)
  })

  it('has the same keys in every language (tsc checks it too)', () => {
    assert.deepEqual(listKeyPaths(en), listKeyPaths(uk))
  })

  it('has no empty texts in any language', () => {
    for (const dictionary of [uk, en]) {
      for (const [path, text] of listTexts(dictionary)) {
        if (typeof text === 'string') assert.ok(text.trim().length > 0, path)
      }
      assert.ok(dictionary.vault.entryCountWords.other.length > 0)
    }
  })
})
