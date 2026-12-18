import { useEffect, useRef, useState } from 'react'
import type { Task } from '../types'

interface Props {
  task: Task
  onCancel: () => void
  onConfirm: () => Promise<void>
}

export function ConfirmDeleteModal({ task, onCancel, onConfirm }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    ref.current?.showModal()
  }, [])

  async function confirm() {
    setBusy(true)
    try {
      await onConfirm()
    } finally {
      setBusy(false)
    }
  }

  return (
    // onClose fires on Esc too, which counts as Cancel.
    <dialog ref={ref} className="modal confirm-modal" onClose={onCancel} aria-labelledby="confirm-delete-title">
      <h2 id="confirm-delete-title">Delete task?</h2>
      <p className="warning">
        <span aria-hidden="true">⚠️</span>
        <span>
          <strong>“{task.title}”</strong> will be permanently deleted. This action cannot be undone.
        </span>
      </p>
      <div className="modal-actions">
        {/* Cancel is the safe default, so it gets initial focus. */}
        <button type="button" onClick={onCancel} autoFocus>
          Cancel
        </button>
        <button type="button" className="danger" onClick={confirm} disabled={busy}>
          {busy ? 'Deleting…' : 'Delete'}
        </button>
      </div>
    </dialog>
  )
}
