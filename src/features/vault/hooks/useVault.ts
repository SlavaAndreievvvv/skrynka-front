import { useContext } from 'react'
import type { VaultContextValue } from '../entities/vaultTypes.ts'
import { VaultContext } from './vaultContext.ts'

/** The vault state and actions; only inside VaultProvider. */
export function useVault(): VaultContextValue {
  const vaultContext = useContext(VaultContext)
  if (!vaultContext) throw new Error('useVault must be used inside VaultProvider')
  return vaultContext
}
