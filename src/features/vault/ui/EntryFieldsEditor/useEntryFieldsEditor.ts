import { useState, type ChangeEvent } from 'react'
import { getMessages } from '#i18n/index.ts'
import type { CustomFieldsEditor } from '../../entities/vaultTypes.ts'

/**
 * View state of the editor only: the `.env` panel, masked rows and the row whose password generator is open.
 * Saved values start masked (like on the card); what the user types now stays visible.
 */
export const useEntryFieldsEditor = (editor: CustomFieldsEditor) => {
  const [isPasteOpen, setIsPasteOpen] = useState(false)
  const [envText, setEnvText] = useState('')
  const [pasteError, setPasteError] = useState<string>()
  const [maskedRowIds, setMaskedRowIds] = useState<ReadonlySet<number>>(
    () => new Set(editor.rows.filter((row) => row.value !== '').map((row) => row.rowId)),
  )
  const [generatorRowId, setGeneratorRowId] = useState<number | null>(null)

  const togglePaste = () => {
    setIsPasteOpen((wasOpen) => !wasOpen)
    setPasteError(undefined)
  }

  const changeEnvText = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setEnvText(event.target.value)
    setPasteError(undefined)
  }

  // The pasted secrets leave this state as soon as they became rows; the rows show what was just pasted.
  const applyEnvText = () => {
    if (!editor.pasteEnv(envText)) {
      setPasteError(getMessages().vault.envNothingFound)
      return
    }
    setEnvText('')
    setIsPasteOpen(false)
    setMaskedRowIds(new Set())
  }

  const toggleRowMask = (rowId: number) => {
    setMaskedRowIds((previous) => {
      const masked = new Set(previous)
      if (masked.has(rowId)) masked.delete(rowId)
      else masked.add(rowId)
      return masked
    })
  }

  const toggleGenerator = (rowId: number) => {
    setGeneratorRowId((openRowId) => (openRowId === rowId ? null : rowId))
  }

  // A generated password is shown, so the user sees what was put into the field.
  const applyGeneratedPassword = (rowId: number, password: string) => {
    editor.changeRow(rowId, { value: password })
    setMaskedRowIds((previous) => {
      const masked = new Set(previous)
      masked.delete(rowId)
      return masked
    })
  }

  return {
    isPasteOpen,
    envText,
    pasteError,
    isRowMasked: (rowId: number) => maskedRowIds.has(rowId),
    isGeneratorOpen: (rowId: number) => generatorRowId === rowId,
    togglePaste,
    changeEnvText,
    applyEnvText,
    toggleRowMask,
    toggleGenerator,
    applyGeneratedPassword,
  }
}
