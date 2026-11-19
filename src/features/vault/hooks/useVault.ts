import { useContext } from 'react'
import type { VaultContextValue } from '../entities/vaultTypes.ts'
import { VaultContext } from './vaultContext.ts'

export const useVault = (): VaultContextValue => {
  const vaultContext = useContext(VaultContext)
  if (!vaultContext) throw new Error('useVault must be used inside VaultProvider')
  return vaultContext
}
