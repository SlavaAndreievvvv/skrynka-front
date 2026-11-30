/** Field names are spelled out here (not imported) to keep errors free of entity imports. */
export type InvalidEntryField = 'name' | 'label' | 'username' | 'url' | 'value' | 'fields' | 'note'
export type InvalidEntryProblem = 'required' | 'too-long' | 'too-many'

/** Which part of which custom field (row of `fields`) is invalid. */
export interface CustomFieldLocation {
  index: number
  part: 'name' | 'value'
}

/** A draft failed validation before encryption. Carries the field, never its content. */
export class InvalidEntryError extends Error {
  readonly field: InvalidEntryField
  readonly problem: InvalidEntryProblem
  /** Set when `field` is `fields` and one row is invalid (not the list as a whole). */
  readonly customField?: CustomFieldLocation

  constructor(field: InvalidEntryField, problem: InvalidEntryProblem, customField?: CustomFieldLocation) {
    super(`Entry field "${field}" is invalid: ${problem}`)
    this.name = 'InvalidEntryError'
    this.field = field
    this.problem = problem
    if (customField) this.customField = customField
  }
}
