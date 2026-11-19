import { useId, useState, type ChangeEvent, type KeyboardEvent } from 'react'
import {
  CHARSET_NAMES,
  DEFAULT_PASSWORD_OPTIONS,
  generatePassword,
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  type CharsetName,
} from '#core/crypto/index.ts'
import { uk } from '#i18n/index.ts'
import { Button } from '#ui/Button/index.ts'
import { Checkbox } from '#ui/Checkbox/index.ts'
import { Icon } from '#ui/Icon/index.ts'
import { clampPasswordLength, hasEnabledCharset, parsePasswordLength } from '../../utils/passwordGeneratorForm.ts'
import styles from './PasswordGenerator.module.css'

const text = uk.vault.generator
const { length: DEFAULT_LENGTH, ...DEFAULT_CHARSETS } = DEFAULT_PASSWORD_OPTIONS
const LENGTH_FIELD_NAME = 'generator-length'

interface PasswordGeneratorProps {
  onGenerate: (password: string) => void
}

/**
 * Options live only while the form is open (nothing sensitive is stored).
 * The slider and the number field edit the same length.
 * Randomness comes from core/crypto (crypto.getRandomValues).
 */
export function PasswordGenerator({ onGenerate }: PasswordGeneratorProps) {
  const [lengthText, setLengthText] = useState(String(DEFAULT_LENGTH))
  const [charsets, setCharsets] = useState<Record<CharsetName, boolean>>(DEFAULT_CHARSETS)
  const sliderId = useId()
  const lengthErrorId = useId()
  const length = parsePasswordLength(lengthText)
  const hasCharset = hasEnabledCharset(charsets)

  function handleLengthChange(event: ChangeEvent<HTMLInputElement>) {
    setLengthText(event.target.value)
  }

  // Enter in this field would otherwise submit (and save) the whole entry form.
  function handleLengthKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') event.preventDefault()
  }

  function handleCharsetToggle(name: CharsetName, isEnabled: boolean) {
    setCharsets((previous) => ({ ...previous, [name]: isEnabled }))
  }

  function handleGenerate() {
    if (length === null) return
    onGenerate(generatePassword({ length, ...charsets }))
  }

  const isLengthInvalid = length === null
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
          value={clampPasswordLength(lengthText) ?? DEFAULT_LENGTH}
          onChange={handleLengthChange}
        />
        <input
          className={styles.number}
          name={LENGTH_FIELD_NAME}
          type="number"
          inputMode="numeric"
          min={MIN_PASSWORD_LENGTH}
          max={MAX_PASSWORD_LENGTH}
          aria-label={text.lengthLabel}
          aria-invalid={isLengthInvalid || undefined}
          aria-describedby={isLengthInvalid ? lengthErrorId : undefined}
          value={lengthText}
          onChange={handleLengthChange}
          onKeyDown={handleLengthKeyDown}
        />
      </div>
      {isLengthInvalid && (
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
            checked={charsets[name]}
            onChange={(event) => handleCharsetToggle(name, event.target.checked)}
          />
        ))}
      </div>
      {!hasCharset && (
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
          disabled={isLengthInvalid || !hasCharset}
          onClick={handleGenerate}
        >
          {text.generateButton}
        </Button>
      </div>
    </fieldset>
  )
}
