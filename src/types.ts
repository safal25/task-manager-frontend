export const STATUSES = ['Backlog', 'In Progress', 'Completed', 'Cancelled'] as const
export type TaskStatus = (typeof STATUSES)[number]

export interface Task {
  id: number
  title: string
  notes: string | null
  due_date: string // YYYY-MM-DD
  status: TaskStatus
  created_at: string
  updated_at: string
}

export type TaskInput = Pick<Task, 'title' | 'notes' | 'due_date' | 'status'>
export type TaskCreate = TaskInput
export type TaskUpdate = Partial<TaskInput>

export interface TaskGroup {
  date: string
  tasks: Task[]
}

export interface TaskGroupPage {
  groups: TaskGroup[]
  next_cursor: string | null
}
