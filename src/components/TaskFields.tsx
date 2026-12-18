import type { TaskDraft } from '../taskDraft'
import { STATUSES, type TaskStatus } from '../types'

interface Props {
  value: TaskDraft
  onChange: (draft: TaskDraft) => void
  autoFocus?: boolean
}

export function TaskFields({ value, onChange, autoFocus }: Props) {
  const set = <K extends keyof TaskDraft>(k: K, v: TaskDraft[K]) => onChange({ ...value, [k]: v })
  return (
    <div className="fields">
      <label>
        Title
        <input
          value={value.title}
          onChange={(e) => set('title', e.target.value)}
          maxLength={200}
          required
          autoFocus={autoFocus}
        />
      </label>
      <label>
        Notes
        <textarea value={value.notes} onChange={(e) => set('notes', e.target.value)} rows={3} placeholder="Optional" />
      </label>
      <div className="fields-row">
        <label>
          Due date
          <input type="date" value={value.due_date} onChange={(e) => set('due_date', e.target.value)} required />
        </label>
        <label>
          Status
          <select value={value.status} onChange={(e) => set('status', e.target.value as TaskStatus)}>
            {STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
      </div>
    </div>
  )
}
