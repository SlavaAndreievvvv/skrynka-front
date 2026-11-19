import { useRef, type ChangeEvent, type FormEvent } from 'react'
import { formatDate, formatEntryCount, formatInteger, uk } from '#i18n/index.ts'
import { Banner } from '#ui/Banner/index.ts'
import { Button } from '#ui/Button/index.ts'
import { FormError } from '#ui/FormError/index.ts'
import { KeyValueList } from '#ui/KeyValueList/index.ts'
import { PasswordField } from '#ui/PasswordField/index.ts'
import type { BackupSource } from '../../entities/backupTypes.ts'
import { useBackupImport } from '../../hooks/useBackupImport.ts'
import styles from './ImportBackup.module.css'

const text = uk.profile
const BACKUP_PASSWORD_FIELD = 'backupPassword'
const BACKUP_FILE_TYPES = '.json,application/json'

interface ImportBackupProps {
  backupSource: BackupSource
}

/** Restores entries from a backup file; the steps live in useBackupImport. */
export function ImportBackup({ backupSource }: ImportBackupProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { step, errorMessage, chooseFile, submitPassword, confirmImport, reset } =
    useBackupImport(backupSource)

  function openFilePicker() {
    const fileInput = fileInputRef.current
    if (!fileInput) return
    fileInput.click()
  }

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const file = input.files ? input.files.item(0) : null
    // Cleared so that picking the same file again fires `change` again.
    input.value = ''
    if (file) await chooseFile(file)
  }

  // Uncontrolled: the backup password is read from FormData and never kept in state.
  async function handlePasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const password = new FormData(form).get(BACKUP_PASSWORD_FIELD)
    form.reset()
    if (typeof password === 'string') await submitPassword(password)
  }

  if (step.kind === 'needs-password') {
    return (
      <form className={styles.import} onSubmit={handlePasswordSubmit} noValidate>
        <Banner tone="warning">{text.importPasswordNote(formatDate(step.backup.exportedAt))}</Banner>
        <PasswordField
          label={text.importPasswordLabel}
          name={BACKUP_PASSWORD_FIELD}
          autoComplete="off"
          autoFocus
          showLabel={uk.auth.showPassword}
          hideLabel={uk.auth.hidePassword}
        />
        <FormError message={errorMessage} />
        <div className={styles.actions}>
          <Button variant="secondary" onClick={reset}>
            {text.cancelButton}
          </Button>
          <Button type="submit">{text.importCheckButton}</Button>
        </div>
      </form>
    )
  }

  if (step.kind === 'ready' || step.kind === 'importing') {
    const { plan } = step
    const newCount = plan.payloads.length
    const isImporting = step.kind === 'importing'
    const importedCount = step.kind === 'importing' ? step.importedCount : 0
    const unreadableItems =
      plan.unreadableCount > 0 ? [{ term: text.importUnreadableLabel, value: formatInteger(plan.unreadableCount) }] : []
    const summaryItems = [
      { term: text.importNewLabel, value: formatInteger(newCount) },
      { term: text.importDuplicateLabel, value: formatInteger(plan.duplicateCount) },
      ...unreadableItems,
    ]
    return (
      <div className={styles.import}>
        <p className={styles.summaryTitle}>
          {text.importSummary(formatDate(plan.exportedAt), plan.email)}: {formatEntryCount(plan.totalCount)}
        </p>
        <KeyValueList items={summaryItems} />
        {isImporting && (
          <>
            <progress className={styles.progress} value={importedCount} max={newCount} />
            <p role="status" className={styles.progressText}>
              {text.importProgress(importedCount, newCount)}
            </p>
          </>
        )}
        {newCount === 0 && <Banner tone="success">{text.importNothingNew}</Banner>}
        <FormError message={errorMessage} />
        <div className={styles.actions}>
          <Button variant="secondary" disabled={isImporting} onClick={reset}>
            {newCount === 0 ? text.doneButton : text.cancelButton}
          </Button>
          {newCount > 0 && (
            <Button
              isBusy={isImporting}
              busyLabel={text.importProgress(importedCount, newCount)}
              onClick={confirmImport}
            >
              {text.importConfirm(formatEntryCount(newCount))}
            </Button>
          )}
        </div>
      </div>
    )
  }

  if (step.kind === 'done') {
    return (
      <div className={styles.import}>
        <Banner tone="success" role="status">
          {text.importDone(formatEntryCount(step.importedCount))}
        </Banner>
        <div className={styles.actions}>
          <Button variant="secondary" onClick={reset}>
            {text.doneButton}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.import}>
      <input ref={fileInputRef} type="file" accept={BACKUP_FILE_TYPES} hidden onChange={handleFileChange} />
      <div className={styles.actions}>
        <Button
          variant="secondary"
          icon="upload"
          isBusy={step.kind === 'checking'}
          busyLabel={text.importChecking}
          onClick={openFilePicker}
        >
          {text.importButton}
        </Button>
      </div>
      <FormError message={errorMessage} />
    </div>
  )
}
