import { useState } from 'react'
import { BackupPasswordError, MAX_BACKUP_BYTES, parseBackup, type VaultBackup } from '#core/vault/index.ts'
import { getErrorMessage, uk } from '#i18n/index.ts'
import type { BackupSource, ImportStep } from '../entities/backupTypes.ts'

const BYTES_PER_MEGABYTE = 1024 * 1024
const IDLE: ImportStep = { kind: 'idle' }

/**
 * Restore from a backup file: read → (ask for the backup's password) → check
 * and preview → import in batches. Nothing reaches the server before the user
 * confirms the preview.
 */
export function useBackupImport(backupSource: BackupSource) {
  const [step, setStep] = useState<ImportStep>(IDLE)
  const [errorMessage, setErrorMessage] = useState<string>()

  async function checkBackup(backup: VaultBackup, password: string | null) {
    setStep({ kind: 'checking', backup })
    setErrorMessage(undefined)
    try {
      setStep({ kind: 'ready', plan: await backupSource.prepareImport(backup, password) })
    } catch (error) {
      setErrorMessage(getErrorMessage(error))
      // A wrong password keeps the user on the password step; anything else starts over.
      setStep(error instanceof BackupPasswordError ? { kind: 'needs-password', backup } : IDLE)
    }
  }

  async function chooseFile(file: File) {
    setErrorMessage(undefined)
    if (file.size > MAX_BACKUP_BYTES) {
      setErrorMessage(uk.profile.importTooLarge(MAX_BACKUP_BYTES / BYTES_PER_MEGABYTE))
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

  /** The password lives only in this call; a wrong one keeps the password step with an error. */
  async function submitPassword(password: string) {
    if (step.kind !== 'needs-password') return
    await checkBackup(step.backup, password)
  }

  async function confirmImport() {
    if (step.kind !== 'ready') return
    const { plan } = step
    setStep({ kind: 'importing', plan, importedCount: 0 })
    setErrorMessage(undefined)
    try {
      const importedCount = await backupSource.importBackup(plan, (count) =>
        setStep({ kind: 'importing', plan, importedCount: count }),
      )
      setStep({ kind: 'done', importedCount })
    } catch (error) {
      setErrorMessage(getErrorMessage(error))
      setStep(IDLE)
    }
  }

  function reset() {
    setErrorMessage(undefined)
    setStep(IDLE)
  }

  return { step, errorMessage, chooseFile, submitPassword, confirmImport, reset }
}
