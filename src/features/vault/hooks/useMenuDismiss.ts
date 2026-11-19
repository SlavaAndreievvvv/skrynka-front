import { useEffect, type RefObject } from 'react'

interface MenuDismissOptions {
  /** The trigger and the menu; a press inside it does not close the menu. */
  containerRef: RefObject<HTMLElement | null>
  isOpen: boolean
  onDismiss: () => void
}

/**
 * Moves focus to the menu trigger (the first button of the container). Call it
 * before the menu unmounts with the focused item in it: otherwise focus falls
 * to <body>, and a dialog opened from the menu would return focus there too.
 */
export function focusMenuTrigger(containerRef: RefObject<HTMLElement | null>) {
  const container = containerRef.current
  if (container === null) return
  const trigger = container.querySelector('button')
  if (trigger) trigger.focus()
}

/** Closes an open menu on Esc (focus goes back to the trigger) or on a press outside `containerRef`. */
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
      focusMenuTrigger(containerRef)
      onDismiss()
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [containerRef, isOpen, onDismiss])
}
