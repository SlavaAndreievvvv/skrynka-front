import { useId, useState } from 'react'
import { getErrorMessage, uk } from '#i18n/index.ts'
import { Button } from '#ui/Button/index.ts'
import { FormError } from '#ui/FormError/index.ts'
import { useVault } from '../../hooks/useVault.ts'
import styles from './ExportBackupButton.module.css'

const text = uk.vault

/** Downloads a JSON backup with fresh ciphertext from the server — nothing decrypted. */
export function ExportBackupButton() {
  const { exportBackup } = useVault()
  const [isExporting, setIsExporting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string>()
  const hintId = useId()

  async function handleExport() {
    setIsExporting(true)
    setErrorMessage(undefined)
    try {
      await exportBackup()
    } catch (error) {
      setErrorMessage(getErrorMessage(error))
    }
    setIsExporting(false)
  }

  return (
    <div className={styles.export}>
      <Button
        variant="secondary"
        isBusy={isExporting}
        busyLabel={text.exportBusy}
        aria-describedby={hintId}
        onClick={handleExport}
      >
        {text.exportButton}
      </Button>
      <p id={hintId} className={styles.hint}>
        {text.exportHint}
      </p>
      <FormError message={errorMessage} />
    </div>
  )
}
