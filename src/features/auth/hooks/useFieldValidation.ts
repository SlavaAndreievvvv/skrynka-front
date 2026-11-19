import { useState, type FocusEvent, type FormEvent } from 'react'
import { hasFormProblems, type CredentialsFormProblems } from '#core/session/index.ts'
import { getFormProblemMessage } from '#i18n/index.ts'
import { addTouchedField, getFieldFeedback, removeSecretFields } from '../utils/fieldFeedback.ts'
import { AUTH_FIELD, isAuthField, type AuthField } from '../utils/formFields.ts'

type ValidateForm = (formData: FormData) => CredentialsFormProblems

const NO_TOUCHED_FIELDS: ReadonlySet<AuthField> = new Set()
const ALL_FIELDS: ReadonlySet<AuthField> = new Set(Object.values(AUTH_FIELD))

export interface FieldState {
  error: string | undefined
  isValid: boolean
}

function readAuthField(target: EventTarget): AuthField | null {
  const isInput = target instanceof HTMLInputElement
  return isInput && isAuthField(target.name) ? target.name : null
}

/** Values are read from FormData only for the check: state holds problems and touched fields, never a password. */
export const useFieldValidation = (validateForm: ValidateForm) => {
  const [touchedFields, setTouchedFields] = useState(NO_TOUCHED_FIELDS)
  const [problems, setProblems] = useState<CredentialsFormProblems>({})

  const checkForm = (form: HTMLFormElement): CredentialsFormProblems => {
    const formProblems = validateForm(new FormData(form))
    setProblems(formProblems)
    return formProblems
  }

  const handleBlur = (event: FocusEvent<HTMLFormElement>) => {
    const field = readAuthField(event.target)
    if (!field) return
    setTouchedFields((previous) => addTouchedField(previous, field))
    checkForm(event.currentTarget)
  }

  const handleChange = (event: FormEvent<HTMLFormElement>) => {
    // A checkbox is "left" the moment it is clicked.
    const field = readAuthField(event.target)
    const isCheckbox = event.target instanceof HTMLInputElement && event.target.type === 'checkbox'
    if (field && isCheckbox) setTouchedFields((previous) => addTouchedField(previous, field))
    checkForm(event.currentTarget)
  }

  const validateAllFields = (form: HTMLFormElement): boolean => {
    setTouchedFields(ALL_FIELDS)
    return !hasFormProblems(checkForm(form))
  }

  /** The password inputs were just emptied (clearSecretFields): they start over. */
  const forgetSecretFields = () => {
    setTouchedFields(removeSecretFields)
    setProblems({})
  }

  const getFieldState = (field: AuthField): FieldState => {
    const feedback = getFieldFeedback(field, problems, touchedFields)
    return { error: getFormProblemMessage(feedback.problem), isValid: feedback.isValid }
  }

  return { handleBlur, handleChange, validateAllFields, forgetSecretFields, getFieldState }
}
