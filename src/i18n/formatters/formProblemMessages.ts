import { MIN_MASTER_PASSWORD_LENGTH, type CredentialsFormProblem } from '#core/session/index.ts'
import { ENTRY_FIELD_LIMITS, type EntryField, type InvalidEntryProblem } from '#core/vault/index.ts'
import { getMessages } from '../locale/getMessages.ts'

export function getFormProblemMessage(problem: CredentialsFormProblem | undefined): string | undefined {
  if (problem === undefined) return undefined
  const messages = getMessages().formProblems
  const messageByProblem: Record<CredentialsFormProblem, string> = {
    'email-invalid': messages.emailInvalid,
    'password-missing': messages.passwordMissing,
    'password-too-short': messages.passwordTooShort(MIN_MASTER_PASSWORD_LENGTH),
    'password-unchanged': messages.passwordUnchanged,
    'passwords-differ': messages.passwordsDiffer,
    'warning-not-accepted': messages.warningNotAccepted,
  }
  return messageByProblem[problem]
}

export function getEntryProblemMessage(field: EntryField, problem: InvalidEntryProblem): string {
  const messages = getMessages()
  const fieldName = messages.vault.entryFieldNames[field]
  if (problem === 'required') return messages.errors.entryFieldRequired(fieldName)
  return messages.errors.entryFieldTooLong(fieldName, ENTRY_FIELD_LIMITS[field])
}
