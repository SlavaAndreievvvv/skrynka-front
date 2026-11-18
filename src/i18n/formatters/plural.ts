import { uk } from '../uk/index.ts'

const ukrainianPluralRules = new Intl.PluralRules('uk')

/** «1 запис», «3 записи», «5 записів», «1,5 запису». */
export function formatEntryCount(count: number): string {
  const category = ukrainianPluralRules.select(count)
  const words: Record<string, string> = uk.vault.entryCountWords
  const word = words[category] ?? uk.vault.entryCountWords.many
  return `${count} ${word}`
}
