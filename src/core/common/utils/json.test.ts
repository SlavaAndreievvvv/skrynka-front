import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  isJsonObject,
  readJsonObject,
  readOptionalString,
  readRequiredNumber,
  readRequiredString,
} from './json.ts'

class ShapeError extends Error {}
const toShapeError = () => new ShapeError()

describe('json readers', () => {
  it('isJsonObject accepts plain objects only', () => {
    assert.equal(isJsonObject({}), true)
    for (const candidate of [null, undefined, [], 'x', 1, true]) {
      assert.equal(isJsonObject(candidate), false, String(candidate))
    }
  })

  it('readJsonObject returns the object or throws the caller error', () => {
    const json = { a: 1 }
    assert.equal(readJsonObject(json, toShapeError), json)
    assert.throws(() => readJsonObject([json], toShapeError), ShapeError)
  })

  it('readRequiredString', () => {
    assert.equal(readRequiredString({ name: 'Gmail' }, 'name', toShapeError), 'Gmail')
    assert.equal(readRequiredString({ name: '' }, 'name', toShapeError), '')
    for (const json of [{}, { name: 1 }, { name: null }]) {
      assert.throws(() => readRequiredString(json, 'name', toShapeError), ShapeError)
    }
  })

  it('readOptionalString: absent → undefined, wrong type → error', () => {
    assert.equal(readOptionalString({}, 'note', toShapeError), undefined)
    assert.equal(readOptionalString({ note: 'n' }, 'note', toShapeError), 'n')
    assert.throws(() => readOptionalString({ note: 42 }, 'note', toShapeError), ShapeError)
    assert.throws(() => readOptionalString({ note: null }, 'note', toShapeError), ShapeError)
  })

  it('readRequiredNumber accepts finite numbers only', () => {
    assert.equal(readRequiredNumber({ n: 600000 }, 'n', toShapeError), 600000)
    for (const json of [{}, { n: '600000' }, { n: Number.NaN }, { n: Infinity }]) {
      assert.throws(() => readRequiredNumber(json, 'n', toShapeError), ShapeError)
    }
  })
})
