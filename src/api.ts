import { today } from './dates'
import type { Task, TaskCreate, TaskGroupPage, TaskUpdate } from './types'

const BASE = `${(import.meta.env.VITE_API_URL ?? 'http://localhost:8000').replace(/\/$/, '')}/api/v1`
const TOKEN_KEY = 'tm_token'

export const auth = {
  get token() {
    return localStorage.getItem(TOKEN_KEY)
  },
  set(token: string) {
    localStorage.setItem(TOKEN_KEY, token)
  },
  clear() {
    localStorage.removeItem(TOKEN_KEY)
  },
}

export class UnauthorizedError extends Error {}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  if (init.body) headers.set('Content-Type', 'application/json')
  if (auth.token) headers.set('Authorization', `Bearer ${auth.token}`)

  const res = await fetch(`${BASE}${path}`, { ...init, headers })
  if (res.status === 401) {
    auth.clear()
    throw new UnauthorizedError('Please log in again')
  }
  if (!res.ok) {
    const body = await res.json().catch(() => null)
    const detail = body?.detail
    throw new Error(typeof detail === 'string' ? detail : `Request failed (${res.status})`)
  }
  return (res.status === 204 ? undefined : await res.json()) as T
}

function qs(params: Record<string, string | null | undefined>): string {
  const p = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) if (v) p.set(k, v)
  return p.toString()
}

export const api = {
  async login(password: string) {
    const { access_token } = await request<{ access_token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ password }),
    })
    auth.set(access_token)
  },
  homeTasks: () => request<Task[]>(`/tasks/home?${qs({ today: today() })}`),
  upcoming: (opts: { q?: string; date?: string; cursor?: string | null } = {}) =>
    request<TaskGroupPage>(`/tasks/upcoming?${qs({ today: today(), ...opts })}`),
  past: (opts: { cursor?: string | null } = {}) =>
    request<TaskGroupPage>(`/tasks/past?${qs({ today: today(), ...opts })}`),
  createTask: (body: TaskCreate) =>
    request<Task>('/tasks', { method: 'POST', body: JSON.stringify(body) }),
  updateTask: (id: number, body: TaskUpdate) =>
    request<Task>(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteTask: (id: number) => request<void>(`/tasks/${id}`, { method: 'DELETE' }),
}
