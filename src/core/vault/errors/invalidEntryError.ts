/** Field names are spelled out here (not imported) to keep errors free of entity imports. */
export type InvalidEntryField = 'name' | 'label' | 'username' | 'url' | 'value' | 'note'
export type InvalidEntryProblem = 'required' | 'too-long'

/** A draft failed validation before encryption. Carries the field, never its content. */
export class InvalidEntryError extends Error {
  readonly field: InvalidEntryField
  readonly problem: InvalidEntryProblem

  constructor(field: InvalidEntryField, problem: InvalidEntryProblem) {
    super(`Entry field "${field}" is invalid: ${problem}`)
    this.name = 'InvalidEntryError'
    this.field = field
    this.problem = problem
  }
}
