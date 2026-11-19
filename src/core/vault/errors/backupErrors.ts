export type InvalidBackupProblem = 'not-json' | 'not-skrynka' | 'unsupported-version' | 'malformed'

/** The chosen file is not a Skrynka backup this version can read. Carries no file content. */
export class InvalidBackupError extends Error {
  readonly problem: InvalidBackupProblem

  constructor(problem: InvalidBackupProblem, options?: ErrorOptions) {
    super(`Invalid backup file: ${problem}`, options)
    this.name = 'InvalidBackupError'
    this.problem = problem
  }
}

/** The password does not open this backup (or none was given for a backup that needs one). */
export class BackupPasswordError extends Error {
  constructor() {
    super('The password does not match this backup')
    this.name = 'BackupPasswordError'
  }
}

/** The vault key changed (password change) after the file was checked: check it again. */
export class StaleImportError extends Error {
  constructor() {
    super('The vault key changed after the backup was checked')
    this.name = 'StaleImportError'
  }
}
