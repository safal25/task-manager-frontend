import { useEffect, useRef, useState, type FormEvent } from 'react'
import { api } from '../api'
import { useOnError } from '../errors'
import type { Task } from '../types'
import { draftFromTask, draftToInput, isDraftValid } from '../taskDraft'
import { TaskFields } from './TaskFields'

interface Props {
  task: Task
  onClose: () => void
  onSaved: (task: Task) => void
}

export function EditTaskModal({ task, onClose, onSaved }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const [draft, setDraft] = useState(() => draftFromTask(task))
  const [busy, setBusy] = useState(false)
  const onError = useOnError()

  useEffect(() => {
    ref.current?.showModal()
  }, [])

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!isDraftValid(draft)) return
    setBusy(true)
    try {
      onSaved(await api.updateTask(task.id, draftToInput(draft)))
      onClose()
    } catch (err) {
      onError(err)
      setBusy(false)
    }
  }

  return (
    // onClose fires for Esc as well as programmatic close.
    <dialog ref={ref} className="modal" onClose={onClose}>
      <form onSubmit={submit}>
        <h2>Edit task</h2>
        <TaskFields value={draft} onChange={setDraft} autoFocus />
        <div className="modal-actions">
          <button type="button" className="secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" disabled={busy || !isDraftValid(draft)}>
            {busy ? 'Saving…' : 'Save'}
          </button>
        </div>
      </form>
    </dialog>
  )
}
