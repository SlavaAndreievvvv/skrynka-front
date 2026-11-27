import type { Messages } from '../locale/messages.ts'
import { app } from './app.ts'
import { auth } from './auth.ts'
import { errors } from './errors.ts'
import { formProblems } from './formProblems.ts'
import { profile } from './profile.ts'
import { vault } from './vault.ts'

export const en: Messages = { app, auth, formProblems, vault, profile, errors }
