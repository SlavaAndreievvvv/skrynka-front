import type { ReactNode } from 'react'
import type { EntryClipboard, VaultStore } from '../../entities/vaultTypes.ts'
import { useVaultState } from '../../hooks/useVaultState.ts'
import { VaultContext } from '../../hooks/vaultContext.ts'

interface VaultProviderProps {
  vault: VaultStore
  clipboard: EntryClipboard
  children: ReactNode
}

/** Loads the vault once and shares its state with the components inside. */
export function VaultProvider({ vault, clipboard, children }: VaultProviderProps) {
  const vaultContextValue = useVaultState({ vault, clipboard })
  return <VaultContext value={vaultContextValue}>{children}</VaultContext>
}
