import { useEffect, type RefObject } from 'react'

interface MenuDismissOptions {
  /** The trigger and the menu; a press inside it does not close the menu. */
  containerRef: RefObject<HTMLElement | null>
  isOpen: boolean
  onDismiss: () => void
}

/**
 * Closes an open menu on Esc or on a press outside `containerRef`. Esc also
 * returns focus to the container's first button (the trigger), so keyboard
 * focus is not lost with the menu.
 */
export function useMenuDismiss({ containerRef, isOpen, onDismiss }: MenuDismissOptions) {
  useEffect(() => {
    if (!isOpen) return undefined

    function handlePointerDown(event: PointerEvent) {
      const container = containerRef.current
      const isInside = container !== null && event.target instanceof Node && container.contains(event.target)
      if (!isInside) onDismiss()
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      onDismiss()
      const container = containerRef.current
      if (container === null) return
      const trigger = container.querySelector('button')
      if (trigger) trigger.focus()
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [containerRef, isOpen, onDismiss])
}
