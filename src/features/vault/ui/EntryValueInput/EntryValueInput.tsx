import type { ChangeEvent } from 'react'
import type { EntryValueKind } from '#core/vault/index.ts'
import { getMessages } from '#i18n/index.ts'
import { Button } from '#ui/Button/index.ts'
import { IconButton } from '#ui/IconButton/index.ts'
import { TextArea } from '#ui/TextArea/index.ts'
import { TextField } from '#ui/TextField/index.ts'
import styles from './EntryValueInput.module.css'

/** A private key needs room; a card number is a one-line input (see below). */
const ROWS_BY_KIND: Readonly<Record<Exclude<EntryValueKind, 'cardNumber'>, number>> = {
  value: 3,
  password: 3,
  privateKey: 6,
}

interface EntryValueInputProps {
  label: string
  valueKind: EntryValueKind | null
  value: string
  error?: string
  isValid: boolean
  /** Shown in clear; an existing entry starts hidden behind «Показати, щоб змінити». */
  isShown: boolean
  canHide: boolean
  focusTarget: 'value' | 'reveal' | null
  onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void
  onBlur: () => void
  onReveal: () => void
  onHide: () => void
}

/** The main secret of the entry form, named by the entry type. */
export const EntryValueInput = (props: EntryValueInputProps) => {
  const text = getMessages().vault

  if (!props.isShown) {
    return (
      <div className={styles.hiddenValue}>
        <span className={styles.hiddenValueLabel}>{props.label}</span>
        <div className={styles.maskedControl}>
          <span className={styles.masked}>{text.hiddenValue}</span>
          <IconButton
            icon="eye"
            label={text.revealToEdit}
            size="sm"
            autoFocus={props.focusTarget === 'reveal'}
            onClick={props.onReveal}
          />
        </div>
      </div>
    )
  }
  const inputProps = {
    label: props.label,
    name: 'value',
    autoComplete: 'off',
    autoCapitalize: 'off',
    spellCheck: false,
    autoFocus: props.focusTarget === 'value',
    value: props.value,
    error: props.error,
    isValid: props.isValid,
    onChange: props.onChange,
    onBlur: props.onBlur,
  }
  return (
    <div className={styles.shownValue}>
      {props.valueKind === 'cardNumber' ? (
        <TextField {...inputProps} inputMode="numeric" className={styles.mono} />
      ) : (
        <TextArea {...inputProps} rows={ROWS_BY_KIND[props.valueKind ?? 'value']} isMonospace />
      )}
      {props.canHide && (
        <Button variant="ghost" size="sm" icon="eyeOff" className={styles.hideValue} onClick={props.onHide}>
          {text.hideValue}
        </Button>
      )}
    </div>
  )
}
