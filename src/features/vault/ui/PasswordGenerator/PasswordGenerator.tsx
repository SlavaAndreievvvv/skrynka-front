import { useId } from 'react'
import { CHARSET_NAMES, MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from '#core/crypto/index.ts'
import { getMessages } from '#i18n/index.ts'
import { Button } from '#ui/Button/index.ts'
import { Checkbox } from '#ui/Checkbox/index.ts'
import { Icon } from '#ui/Icon/index.ts'
import { usePasswordGenerator } from './usePasswordGenerator.ts'
import styles from './PasswordGenerator.module.css'

const LENGTH_FIELD_NAME = 'generator-length'

interface PasswordGeneratorProps {
  onGenerate: (password: string) => void
}

export const PasswordGenerator = ({ onGenerate }: PasswordGeneratorProps) => {
  const generator = usePasswordGenerator(onGenerate)
  const sliderId = useId()
  const lengthErrorId = useId()
  const text = getMessages().vault.generator

  return (
    <fieldset className={styles.generator}>
      <legend className={styles.title}>
        <Icon name="key" />
        {text.title}
      </legend>
      <div className={styles.length}>
        <label className={styles.lengthLabel} htmlFor={sliderId}>
          {text.lengthLabel}
        </label>
        <input
          id={sliderId}
          className={styles.slider}
          type="range"
          min={MIN_PASSWORD_LENGTH}
          max={MAX_PASSWORD_LENGTH}
          value={generator.sliderLength}
          onChange={generator.handleLengthChange}
        />
        <input
          className={styles.number}
          name={LENGTH_FIELD_NAME}
          type="number"
          inputMode="numeric"
          min={MIN_PASSWORD_LENGTH}
          max={MAX_PASSWORD_LENGTH}
          aria-label={text.lengthLabel}
          aria-invalid={generator.isLengthInvalid || undefined}
          aria-describedby={generator.isLengthInvalid ? lengthErrorId : undefined}
          value={generator.lengthText}
          onChange={generator.handleLengthChange}
          onKeyDown={generator.handleLengthKeyDown}
        />
      </div>
      {generator.isLengthInvalid && (
        <p id={lengthErrorId} className={styles.problem}>
          <Icon name="alert" />
          {text.lengthRange(MIN_PASSWORD_LENGTH, MAX_PASSWORD_LENGTH)}
        </p>
      )}
      <div className={styles.charsets}>
        {CHARSET_NAMES.map((name) => (
          <Checkbox
            key={name}
            label={text.charsetNames[name]}
            name={`generator-${name}`}
            checked={generator.charsets[name]}
            onChange={(event) => generator.toggleCharset(name, event.target.checked)}
          />
        ))}
      </div>
      {!generator.hasCharset && (
        <p className={styles.problem}>
          <Icon name="alert" />
          {text.noCharsets}
        </p>
      )}
      <div>
        <Button
          variant="secondary"
          size="sm"
          icon="refresh"
          disabled={!generator.canGenerate}
          onClick={generator.generate}
        >
          {text.generateButton}
        </Button>
      </div>
    </fieldset>
  )
}
