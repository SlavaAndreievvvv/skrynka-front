import { useState } from 'react'
import { BackupPasswordError, MAX_BACKUP_BYTES, parseBackup, type VaultBackup } from '#core/vault/index.ts'
import { getErrorMessage, getMessages, withLocaleLocked } from '#i18n/index.ts'
import type { BackupSource, ImportStep } from '../../entities/backupTypes.ts'

const BYTES_PER_MEGABYTE = 1024 * 1024
const IDLE: ImportStep = { kind: 'idle' }

/** Nothing reaches the server before the user confirms the preview. */
export const useBackupImport = (backupSource: BackupSource) => {
  const [step, setStep] = useState<ImportStep>(IDLE)
  const [errorMessage, setErrorMessage] = useState<string>()

  const checkBackup = async (backup: VaultBackup, password: string | null) => {
    setStep({ kind: 'checking', backup })
    setErrorMessage(undefined)
    try {
      // A language switch would remount this section mid-check (and mid-import below).
      const plan = await withLocaleLocked(() => backupSource.prepareImport(backup, password))
      setStep({ kind: 'ready', plan })
    } catch (error) {
      setErrorMessage(getErrorMessage(error))
      // A wrong password keeps the user on the password step; anything else starts over.
      setStep(error instanceof BackupPasswordError ? { kind: 'needs-password', backup } : IDLE)
    }
  }

  const chooseFile = async (file: File) => {
    setErrorMessage(undefined)
    if (file.size > MAX_BACKUP_BYTES) {
      setErrorMessage(getMessages().profile.importTooLarge(MAX_BACKUP_BYTES / BYTES_PER_MEGABYTE))
      return
    }
    setStep({ kind: 'checking', backup: null })
    try {
      const backup = parseBackup(await file.text())
      if (backupSource.isBackupPasswordNeeded(backup)) {
        setStep({ kind: 'needs-password', backup })
        return
      }
      await checkBackup(backup, null)
    } catch (error) {
      setErrorMessage(getErrorMessage(error))
      setStep(IDLE)
    }
  }

  const submitPassword = async (password: string) => {
    if (step.kind !== 'needs-password') return
    await checkBackup(step.backup, password)
  }

  const confirmImport = async () => {
    if (step.kind !== 'ready') return
    const { plan } = step
    setStep({ kind: 'importing', plan, importedCount: 0 })
    setErrorMessage(undefined)
    try {
      const importedCount = await withLocaleLocked(() =>
        backupSource.importBackup(plan, (count) => setStep({ kind: 'importing', plan, importedCount: count })),
      )
      setStep({ kind: 'done', importedCount })
    } catch (error) {
      setErrorMessage(getErrorMessage(error))
      setStep(IDLE)
    }
  }

  const reset = () => {
    setErrorMessage(undefined)
    setStep(IDLE)
  }

  return { step, errorMessage, chooseFile, submitPassword, confirmImport, reset }
}
