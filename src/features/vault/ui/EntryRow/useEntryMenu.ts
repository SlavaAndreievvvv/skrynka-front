import { useCallback, useEffect, useRef, useState } from 'react'

export const useEntryMenu = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const menuContainerRef = useRef<HTMLDivElement>(null)

  // Before the focused item unmounts, or focus falls to <body>.
  const focusTrigger = useCallback(() => {
    const container = menuContainerRef.current
    if (container === null) return
    const trigger = container.querySelector('button')
    if (trigger) trigger.focus()
  }, [])

  const toggleMenu = () => {
    setIsMenuOpen((wasOpen) => !wasOpen)
  }

  const chooseMenuItem = (action: () => void) => {
    focusTrigger()
    setIsMenuOpen(false)
    action()
  }

  useEffect(() => {
    if (!isMenuOpen) return undefined

    const handlePointerDown = (event: PointerEvent) => {
      const container = menuContainerRef.current
      const isInside = container !== null && event.target instanceof Node && container.contains(event.target)
      if (!isInside) setIsMenuOpen(false)
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      focusTrigger()
      setIsMenuOpen(false)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isMenuOpen, focusTrigger])

  return { isMenuOpen, menuContainerRef, toggleMenu, chooseMenuItem }
}
