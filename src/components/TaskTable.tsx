import { useState } from 'react'
import { api } from '../api'
import { formatShort } from '../dates'
import { useOnError } from '../errors'
import { rowClass } from '../taskStyle'
import type { Task } from '../types'
import { ConfirmDeleteModal } from './ConfirmDeleteModal'
import { EditTaskModal } from './EditTaskModal'
import { PencilIcon, TrashIcon } from './icons'

interface Props {
  tasks: Task[]
  today: string
  showDate?: boolean
  onUpdated: (task: Task) => void
  onDeleted: (id: number) => void
}

const statusClass = (s: string) => `badge badge-${s.toLowerCase().replace(' ', '-')}`

export function TaskTable({ tasks, today, showDate, onUpdated, onDeleted }: Props) {
  const [editing, setEditing] = useState<Task | null>(null)
  const onError = useOnError()

  const [deleting, setDeleting] = useState<Task | null>(null)

  async function remove(t: Task) {
    try {
      await api.deleteTask(t.id)
      onDeleted(t.id)
    } catch (err) {
      onError(err)
    } finally {
      setDeleting(null)
    }
  }

  return (
    <div className="table-wrap">
      <table className="tasks">
        <thead>
          <tr>
            <th>Title</th>
            <th>Notes</th>
            {showDate && <th>Due</th>}
            <th>Status</th>
            <th className="actions-col">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((t) => (
            <tr key={t.id} className={rowClass(t, today)}>
              <td className="title-cell">{t.title}</td>
              <td className="notes-cell">{t.notes}</td>
              {showDate && <td className="date-cell">{t.due_date === today ? 'Today' : formatShort(t.due_date)}</td>}
              <td>
                <span className={statusClass(t.status)}>{t.status}</span>
              </td>
              <td className="actions-col">
                <button className="icon" onClick={() => setEditing(t)} aria-label={`Edit "${t.title}"`} title="Edit">
                  <PencilIcon />
                </button>
                <button className="icon danger" onClick={() => setDeleting(t)} aria-label={`Delete "${t.title}"`} title="Delete">
                  <TrashIcon />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {editing && <EditTaskModal task={editing} onClose={() => setEditing(null)} onSaved={onUpdated} />}
      {deleting && (
        <ConfirmDeleteModal task={deleting} onCancel={() => setDeleting(null)} onConfirm={() => remove(deleting)} />
      )}
    </div>
  )
}
