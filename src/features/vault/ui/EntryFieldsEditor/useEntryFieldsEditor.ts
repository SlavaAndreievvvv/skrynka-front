import { useState, type ChangeEvent } from 'react'
import { getMessages } from '#i18n/index.ts'
import type { CustomFieldsEditor } from '../../entities/vaultTypes.ts'

/**
 * View state of the editor only: the `.env` panel and which secret rows are masked.
 * Saved secrets start masked (like the main value of an existing entry); what the user types now stays visible.
 */
export const useEntryFieldsEditor = (editor: CustomFieldsEditor) => {
  const [isPasteOpen, setIsPasteOpen] = useState(false)
  const [envText, setEnvText] = useState('')
  const [pasteError, setPasteError] = useState<string>()
  const [maskedRowIds, setMaskedRowIds] = useState<ReadonlySet<number>>(
    () => new Set(editor.rows.filter((row) => row.isSecret && row.value !== '').map((row) => row.rowId)),
  )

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

  const toggleRowMask = (rowId: number) => {
    setMaskedRowIds((previous) => {
      const masked = new Set(previous)
      if (masked.has(rowId)) masked.delete(rowId)
      else masked.add(rowId)
      return masked
    })
  }

  return {
    isPasteOpen,
    envText,
    pasteError,
    isRowMasked: (rowId: number) => maskedRowIds.has(rowId),
    togglePaste,
    changeEnvText,
    applyEnvText,
    toggleRowMask,
  }
}
