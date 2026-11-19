import { useState, type ChangeEvent, type KeyboardEvent } from 'react'
import { DEFAULT_PASSWORD_OPTIONS, generatePassword, type CharsetName } from '#core/crypto/index.ts'
import {
  clampPasswordLength,
  hasEnabledCharset,
  parsePasswordLength,
} from '../../utils/passwordGeneratorForm.ts'

const { length: DEFAULT_LENGTH, ...DEFAULT_CHARSETS } = DEFAULT_PASSWORD_OPTIONS

export const usePasswordGenerator = (onGenerate: (password: string) => void) => {
  const [lengthText, setLengthText] = useState(String(DEFAULT_LENGTH))
  const [charsets, setCharsets] = useState<Record<CharsetName, boolean>>(DEFAULT_CHARSETS)
  const length = parsePasswordLength(lengthText)
  const sliderLength = clampPasswordLength(lengthText) ?? DEFAULT_LENGTH
  const isLengthInvalid = length === null
  const hasCharset = hasEnabledCharset(charsets)

  const handleLengthChange = (event: ChangeEvent<HTMLInputElement>) => {
    setLengthText(event.target.value)
  }

  // Enter here would submit (and save) the whole entry form.
  const handleLengthKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') event.preventDefault()
  }

  const toggleCharset = (name: CharsetName, isEnabled: boolean) => {
    setCharsets((previous) => ({ ...previous, [name]: isEnabled }))
  }

  const generate = () => {
    if (length === null) return
    onGenerate(generatePassword({ length, ...charsets }))
  }

  return {
    lengthText,
    sliderLength,
    isLengthInvalid,
    charsets,
    hasCharset,
    canGenerate: !isLengthInvalid && hasCharset,
    handleLengthChange,
    handleLengthKeyDown,
    toggleCharset,
    generate,
  }
}
