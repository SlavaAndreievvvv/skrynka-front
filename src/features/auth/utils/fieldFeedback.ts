import type { CredentialsFormProblem, CredentialsFormProblems } from '#core/session/index.ts'
import { isSecretField, type AuthField } from './formFields.ts'

export interface FieldFeedback {
  /** Shown next to the field. */
  problem: CredentialsFormProblem | undefined
  /** Green frame: the field was checked and is fine. */
  isValid: boolean
}

const NEUTRAL: FieldFeedback = Object.freeze({ problem: undefined, isValid: false })

/**
 * A field says nothing until the user has left it (or submitted); after that
 * it shows its problem, or that it is valid, and follows every keystroke.
 */
export function getFieldFeedback(
  field: AuthField,
  problems: CredentialsFormProblems,
  touchedFields: ReadonlySet<AuthField>,
): FieldFeedback {
  if (!touchedFields.has(field)) return NEUTRAL
  const problem = problems[field]
  return { problem, isValid: problem === undefined }
}

export function addTouchedField(touchedFields: ReadonlySet<AuthField>, field: AuthField): ReadonlySet<AuthField> {
  if (touchedFields.has(field)) return touchedFields
  return new Set([...touchedFields, field])
}

/** After a submit the password inputs are emptied, so they start over as untouched. */
export function removeSecretFields(touchedFields: ReadonlySet<AuthField>): ReadonlySet<AuthField> {
  return new Set([...touchedFields].filter((field) => !isSecretField(field)))
}
