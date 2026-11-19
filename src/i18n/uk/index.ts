import { app } from './app.ts'
import { auth } from './auth.ts'
import { errors } from './errors.ts'
import { formProblems } from './formProblems.ts'
import { profile } from './profile.ts'
import { vault } from './vault.ts'

/** Every UI string, split by domain. Components never hard-code text. */
export const uk = { app, auth, formProblems, vault, profile, errors } as const
