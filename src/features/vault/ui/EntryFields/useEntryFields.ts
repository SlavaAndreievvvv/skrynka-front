import { useState } from 'react'

const NO_REVEALED_FIELDS: ReadonlySet<number> = new Set()

/** Which secret fields of a card are shown in clear (by position; the list changes only on save). */
export const useEntryFields = () => {
  const [revealedIndexes, setRevealedIndexes] = useState(NO_REVEALED_FIELDS)

  const toggleReveal = (fieldIndex: number) => {
    setRevealedIndexes((previous) => {
      const revealed = new Set(previous)
      if (revealed.has(fieldIndex)) revealed.delete(fieldIndex)
      else revealed.add(fieldIndex)
      return revealed
    })
  }

  return { isRevealed: (fieldIndex: number) => revealedIndexes.has(fieldIndex), toggleReveal }
}
