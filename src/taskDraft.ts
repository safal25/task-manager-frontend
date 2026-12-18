import type { Task, TaskInput, TaskStatus } from './types'

// Form state for create/edit; `notes` is a plain string here and null-ed on submit.
export interface TaskDraft {
  title: string
  notes: string
  due_date: string
  status: TaskStatus
}

export const draftFromTask = (t: Task): TaskDraft => ({
  title: t.title,
  notes: t.notes ?? '',
  due_date: t.due_date,
  status: t.status,
})

export const draftToInput = (d: TaskDraft): TaskInput => ({
  title: d.title.trim(),
  notes: d.notes.trim() || null,
  due_date: d.due_date,
  status: d.status,
})

export const isDraftValid = (d: TaskDraft) => d.title.trim() !== '' && d.due_date !== ''
