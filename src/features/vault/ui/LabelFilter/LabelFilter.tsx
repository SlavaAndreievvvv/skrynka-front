import { clsx } from 'clsx'
import { uk } from '#i18n/index.ts'
import { Icon } from '#ui/Icon/index.ts'
import { useVault } from '../../hooks/useVault.ts'
import styles from './LabelFilter.module.css'

const text = uk.vault

/** Type chips: «Усі» plus every type in use. Nothing to show while there are no entries. */
export function LabelFilter() {
  const { state, usedLabels, changeFilter } = useVault()
  const { filter } = state

  function handleLabelSelect(label: string | null) {
    changeFilter({ ...filter, label })
  }

  if (usedLabels.length === 0) return null
  return (
    <div role="group" aria-label={text.labelFilterName} className={styles.chips}>
      <button
        type="button"
        className={styles.chip}
        aria-pressed={filter.label === null}
        onClick={() => handleLabelSelect(null)}
      >
        <Icon name="check" />
        {text.allLabels}
      </button>
      {usedLabels.map((label) => (
        <button
          key={label}
          type="button"
          className={clsx(styles.chip, styles.mono)}
          aria-pressed={filter.label === label}
          onClick={() => handleLabelSelect(label)}
        >
          <Icon name="check" />
          {label}
        </button>
      ))}
    </div>
  )
}
