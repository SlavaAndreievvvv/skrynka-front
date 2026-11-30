import { useState } from 'react'

const NO_REVEALED_ROWS: ReadonlySet<string> = new Set()

/** Which secret rows of a card are shown in clear (by row key; EntryRow resets it after a save). */
export const useEntryFields = () => {
  const [revealedKeys, setRevealedKeys] = useState(NO_REVEALED_ROWS)

  const toggleReveal = (rowKey: string) => {
    setRevealedKeys((previous) => {
      const revealed = new Set(previous)
      if (revealed.has(rowKey)) revealed.delete(rowKey)
      else revealed.add(rowKey)
      return revealed
    })
  }

  return { isRevealed: (rowKey: string) => revealedKeys.has(rowKey), toggleReveal }
}
