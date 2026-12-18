import type { Task } from './types'

export const isOpen = (t: Task) => t.status === 'Backlog' || t.status === 'In Progress'

// One rule for every page: overdue open tasks are red, finished (Completed/Cancelled) are green.
export function rowClass(t: Task, today: string): string {
  if (!isOpen(t)) return 'row-done'
  if (t.due_date < today) return 'row-overdue'
  return ''
}
