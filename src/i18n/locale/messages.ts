import type { uk } from '../uk/index.ts'

/** Plural forms keyed by Intl.PluralRules categories; `other` is the fallback. */
export interface PluralWords {
  readonly zero?: string
  readonly one?: string
  readonly two?: string
  readonly few?: string
  readonly many?: string
  readonly other: string
}

/** The Ukrainian dictionary with every text widened to `string`. */
type WidenTexts<T> = T extends string
  ? string
  : T extends (...args: infer Args) => string
    ? (...args: Args) => string
    : { readonly [Key in keyof T]: WidenTexts<T[Key]> }

/** Every dictionary has exactly the Ukrainian keys and parameters: a missing text fails `tsc`. */
export type Messages = WidenTexts<typeof uk>
