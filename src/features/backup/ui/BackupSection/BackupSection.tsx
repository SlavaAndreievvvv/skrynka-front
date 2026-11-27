import { getMessages } from '#i18n/index.ts'
import { Button } from '#ui/Button/index.ts'
import { FormError } from '#ui/FormError/index.ts'
import { Section } from '#ui/Section/index.ts'
import type { BackupSource } from '../../entities/backupTypes.ts'
import { ImportBackup } from '../ImportBackup/index.ts'
import { useBackupExport } from './useBackupExport.ts'
import styles from './BackupSection.module.css'

interface BackupSectionProps {
  backupSource: BackupSource
}

export const BackupSection = ({ backupSource }: BackupSectionProps) => {
  const { isExporting, errorMessage, exportBackup } = useBackupExport(backupSource)
  const text = getMessages().profile

  return (
    <Section title={text.backupTitle} icon="download">
      <p className={styles.note}>{text.backupNote}</p>
      <div className={styles.actions}>
        <Button
          variant="secondary"
          icon="download"
          isBusy={isExporting}
          busyLabel={text.exportBusy}
          onClick={exportBackup}
        >
          {text.exportButton}
        </Button>
      </div>
      <FormError message={errorMessage} />
      <hr className={styles.divider} />
      <ImportBackup backupSource={backupSource} />
    </Section>
  )
}
