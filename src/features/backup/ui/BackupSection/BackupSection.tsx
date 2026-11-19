import { uk } from '#i18n/index.ts'
import { Button } from '#ui/Button/index.ts'
import { FormError } from '#ui/FormError/index.ts'
import { Section } from '#ui/Section/index.ts'
import type { BackupSource } from '../../entities/backupTypes.ts'
import { useBackupExport } from '../../hooks/useBackupExport.ts'
import { ImportBackup } from '../ImportBackup/index.ts'
import styles from './BackupSection.module.css'

const text = uk.profile

interface BackupSectionProps {
  backupSource: BackupSource
}

/** Export of the encrypted backup (CLAUDE.md → "Експорт бекапу") and restore from it. */
export function BackupSection({ backupSource }: BackupSectionProps) {
  const { isExporting, errorMessage, exportBackup } = useBackupExport(backupSource)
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
