import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api'
import { today } from '../dates'
import { useOnError } from '../errors'
import { TaskFields } from '../components/TaskFields'
import { draftToInput, isDraftValid, type TaskDraft } from '../taskDraft'

export function NewTaskPage() {
  const [draft, setDraft] = useState<TaskDraft>(() => ({ title: '', notes: '', due_date: today(), status: 'Backlog' }))
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  const onError = useOnError()

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!isDraftValid(draft)) return
    setBusy(true)
    try {
      await api.createTask(draftToInput(draft))
      navigate('/')
    } catch (err) {
      onError(err)
      setBusy(false)
    }
  }

  return (
    <form className="new-task" onSubmit={submit}>
      <div className="page-head">
        <h2>New task</h2>
      </div>
      <TaskFields value={draft} onChange={setDraft} autoFocus />
      <div className="modal-actions">
        <button type="button" className="secondary" onClick={() => navigate(-1)}>
          Cancel
        </button>
        <button type="submit" disabled={busy || !isDraftValid(draft)}>
          {busy ? 'Creating…' : 'Create task'}
        </button>
      </div>
    </form>
  )
}
