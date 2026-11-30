import { useState, type ChangeEvent } from 'react'
import { getMessages } from '#i18n/index.ts'
import type { CustomFieldsEditor } from '../../entities/vaultTypes.ts'

const NO_REVEALED_ROWS: ReadonlySet<number> = new Set()

/** View state of the editor only: the `.env` panel and which secret rows are shown in clear. */
export const useEntryFieldsEditor = (editor: CustomFieldsEditor) => {
  const [isPasteOpen, setIsPasteOpen] = useState(false)
  const [envText, setEnvText] = useState('')
  const [pasteError, setPasteError] = useState<string>()
  const [revealedRowIds, setRevealedRowIds] = useState(NO_REVEALED_ROWS)

  const togglePaste = () => {
    setIsPasteOpen((wasOpen) => !wasOpen)
    setPasteError(undefined)
  }

  const changeEnvText = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setEnvText(event.target.value)
    setPasteError(undefined)
  }

  // The pasted secrets leave this state as soon as they became rows.
  const applyEnvText = () => {
    if (!editor.pasteEnv(envText)) {
      setPasteError(getMessages().vault.envNothingFound)
      return
    }
    setEnvText('')
    setIsPasteOpen(false)
  }

  const toggleRowReveal = (rowId: number) => {
    setRevealedRowIds((previous) => {
      const revealed = new Set(previous)
      if (revealed.has(rowId)) revealed.delete(rowId)
      else revealed.add(rowId)
      return revealed
    })
  }

  return {
    isPasteOpen,
    envText,
    pasteError,
    isRowRevealed: (rowId: number) => revealedRowIds.has(rowId),
    togglePaste,
    changeEnvText,
    applyEnvText,
    toggleRowReveal,
  }
}
