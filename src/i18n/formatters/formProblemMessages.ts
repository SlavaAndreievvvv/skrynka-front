import { MIN_MASTER_PASSWORD_LENGTH, type CredentialsFormProblem } from '#core/session/index.ts'
import { ENTRY_FIELD_LIMITS, type EntryField, type InvalidEntryProblem } from '#core/vault/index.ts'
import { uk } from '../uk/index.ts'

const messages = uk.formProblems

const MESSAGE_BY_PROBLEM: Record<CredentialsFormProblem, string> = {
  'email-invalid': messages.emailInvalid,
  'password-missing': messages.passwordMissing,
  'password-too-short': messages.passwordTooShort(MIN_MASTER_PASSWORD_LENGTH),
  'password-unchanged': messages.passwordUnchanged,
  'passwords-differ': messages.passwordsDiffer,
  'warning-not-accepted': messages.warningNotAccepted,
}

/** Text for a field-level problem; `undefined` when the field is fine. */
export function getFormProblemMessage(problem: CredentialsFormProblem | undefined): string | undefined {
  return problem === undefined ? undefined : MESSAGE_BY_PROBLEM[problem]
}

/** Text for a problem of an entry field (live form feedback and InvalidEntryError alike). */
export function getEntryProblemMessage(field: EntryField, problem: InvalidEntryProblem): string {
  const fieldName = uk.vault.entryFieldNames[field]
  if (problem === 'required') return uk.errors.entryFieldRequired(fieldName)
  return uk.errors.entryFieldTooLong(fieldName, ENTRY_FIELD_LIMITS[field])
}
