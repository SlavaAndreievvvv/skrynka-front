import { useEffect, useId, useRef, type ReactNode, type SyntheticEvent } from 'react'
import styles from './Dialog.module.css'

interface DialogProps {
  isOpen: boolean
  title: string
  /** Esc and every close button end here; the parent owns `isOpen`. */
  onClose: () => void
  children: ReactNode
}

/**
 * Native modal <dialog>: focus stays inside, the page behind is inert.
 * Children mount only while open, so a form inside starts fresh every time.
 * Browsers may still close a dialog on their own (e.g. a repeated Esc), so the
 * native `close` event calls onClose too; a second call is harmless.
 */
export function Dialog({ isOpen, title, onClose, children }: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  function handleCancel(event: SyntheticEvent<HTMLDialogElement>) {
    // Esc: let the parent decide, so `isOpen` and the DOM never disagree.
    event.preventDefault()
    onClose()
  }

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (isOpen && !dialog.open) dialog.showModal()
    if (!isOpen && dialog.open) dialog.close()
  }, [isOpen])

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={titleId}
      onCancel={handleCancel}
      onClose={onClose}
    >
      {isOpen && (
        <div className={styles.content}>
          <h2 id={titleId} className={styles.title}>
            {title}
          </h2>
          {children}
        </div>
      )}
    </dialog>
  )
}
