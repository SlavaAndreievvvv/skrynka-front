import { useState } from 'react'
import { buildBackupFileName, serializeBackup } from '#core/vault/index.ts'
import { getErrorMessage } from '#i18n/index.ts'
import type { BackupSource } from '../../entities/backupTypes.ts'
import { downloadTextFile } from '../../utils/downloadTextFile.ts'

const BACKUP_MIME_TYPE = 'application/json'

export const useBackupExport = (backupSource: BackupSource) => {
  const [isExporting, setIsExporting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string>()

  const exportBackup = async () => {
    setIsExporting(true)
    setErrorMessage(undefined)
    try {
      const backup = await backupSource.exportBackup()
      downloadTextFile({
        fileName: buildBackupFileName(new Date(backup.exportedAt)),
        text: serializeBackup(backup),
        mimeType: BACKUP_MIME_TYPE,
      })
    } catch (error) {
      setErrorMessage(getErrorMessage(error))
    }
    setIsExporting(false)
  }

  return { isExporting, errorMessage, exportBackup }
}
