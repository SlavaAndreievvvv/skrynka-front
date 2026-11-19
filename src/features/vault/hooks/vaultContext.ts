import { createContext } from 'react'
import type { VaultContextValue } from '../entities/vaultTypes.ts'

/** Filled by VaultProvider; `null` outside of it. */
export const VaultContext = createContext<VaultContextValue | null>(null)
