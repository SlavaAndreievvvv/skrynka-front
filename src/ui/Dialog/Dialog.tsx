import { clsx } from 'clsx'
import { useEffect, useId, useRef, type ReactNode, type SyntheticEvent } from 'react'
import { IconButton } from '#ui/IconButton/index.ts'
import styles from './Dialog.module.css'

type DialogSize = 'md' | 'sm'

interface DialogProps {
  isOpen: boolean
  title: string
  /** Accessible name of the × button (texts come from i18n via props). */
  closeLabel: string
  /** Esc, the × button and every close button end here; the parent owns `isOpen`. */
  onClose: () => void
  /** `sm` for short confirmations. */
  size?: DialogSize
  children: ReactNode
}

/**
 * Native modal <dialog>: focus stays inside, the page behind is inert.
 * Children (DialogBody + DialogFooter, possibly wrapped in a <form>) mount only
 * while open, so a form inside starts fresh every time.
 * Browsers may still close a dialog on their own (e.g. a repeated Esc), so the
 * native `close` event calls onClose too; a second call is harmless.
 */
export function Dialog({ isOpen, title, closeLabel, onClose, size = 'md', children }: DialogProps) {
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
      className={clsx(styles.dialog, size === 'sm' && styles.small)}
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
          {/* Last in the DOM (drawn in the corner): showModal() focuses the first field, not ×. */}
          <IconButton icon="close" label={closeLabel} className={styles.close} onClick={onClose} />
        </div>
      )}
    </dialog>
  )
}
