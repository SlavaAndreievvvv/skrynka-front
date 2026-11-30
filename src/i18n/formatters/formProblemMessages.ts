import { MIN_MASTER_PASSWORD_LENGTH, type CredentialsFormProblem } from '#core/session/index.ts'
import {
  CUSTOM_FIELD_LIMITS,
  ENTRY_FIELD_LIMITS,
  type CustomFieldLocation,
  type EntryField,
  type InvalidEntryProblem,
} from '#core/vault/index.ts'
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

/** The custom field list as a whole: none filled in for a type without a main value, or too many rows. */
function getFieldListProblemMessage(problem: InvalidEntryProblem): string {
  const { errors } = getMessages()
  if (problem === 'too-many') return errors.fieldsTooMany(CUSTOM_FIELD_LIMITS.count)
  return errors.fieldsRequired
}

/**
 * `fieldName` overrides the generic name: the main value is called «Пароль», «Номер картки» … by the entry type.
 */
export function getEntryProblemMessage(
  field: EntryField | 'fields',
  problem: InvalidEntryProblem,
  fieldName?: string,
): string {
  if (field === 'fields') return getFieldListProblemMessage(problem)
  const messages = getMessages()
  const shownName = fieldName ?? messages.vault.entryFieldNames[field]
  if (problem === 'required') return messages.errors.entryFieldRequired(shownName)
  return messages.errors.entryFieldTooLong(shownName, ENTRY_FIELD_LIMITS[field])
}

/** One row of the custom fields: its name or its value. */
export function getCustomFieldProblemMessage(part: CustomFieldLocation['part'], problem: InvalidEntryProblem): string {
  const { errors } = getMessages()
  if (part === 'value') return errors.customFieldValueTooLong(CUSTOM_FIELD_LIMITS.value)
  if (problem === 'required') return errors.customFieldNameRequired
  return errors.customFieldNameTooLong(CUSTOM_FIELD_LIMITS.name)
}
