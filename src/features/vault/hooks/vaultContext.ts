import { createContext } from 'react'
import type { VaultContextValue } from '../entities/vaultTypes.ts'

export const VaultContext = createContext<VaultContextValue | null>(null)
