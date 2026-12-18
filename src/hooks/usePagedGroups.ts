import { useCallback, useEffect, useState } from 'react'
import { useOnError } from '../errors'
import type { Task, TaskGroup, TaskGroupPage } from '../types'

type FetchPage = (cursor: string | null) => Promise<TaskGroupPage>

export interface PagedGroups {
  groups: TaskGroup[]
  hasMore: boolean
  loading: boolean
  loadMore: () => void
  applyUpdate: (task: Task) => void
  applyDelete: (id: number) => void
}

interface Options {
  /** Fetch one page. A new function identity resets the list (e.g. when search filters change). */
  fetchPage: FetchPage
  /** Whether a task belongs on this page at all (date scope + active filters). */
  inScope: (task: Task) => boolean
  descending: boolean
}

interface State {
  source: FetchPage | null // which fetchPage these groups came from
  groups: TaskGroup[]
  cursor: string | null
}

const byCreated = (a: Task, b: Task) => a.created_at.localeCompare(b.created_at)

export function usePagedGroups({ fetchPage, inScope, descending }: Options): PagedGroups {
  const [state, setState] = useState<State>({ source: null, groups: [], cursor: null })
  const [loadingMore, setLoadingMore] = useState(false)
  const onError = useOnError()
  const stale = state.source !== fetchPage

  // First page: reload whenever fetchPage changes.
  useEffect(() => {
    let cancelled = false
    fetchPage(null)
      .then((page) => !cancelled && setState({ source: fetchPage, groups: page.groups, cursor: page.next_cursor }))
      .catch((err) => {
        if (cancelled) return
        onError(err)
        setState({ source: fetchPage, groups: [], cursor: null })
      })
    return () => {
      cancelled = true
    }
  }, [fetchPage, onError])

  const loadMore = useCallback(() => {
    if (stale || state.cursor === null) return
    setLoadingMore(true)
    fetchPage(state.cursor)
      .then((page) =>
        setState((s) =>
          s.source === fetchPage ? { ...s, groups: [...s.groups, ...page.groups], cursor: page.next_cursor } : s,
        ),
      )
      .catch(onError)
      .finally(() => setLoadingMore(false))
  }, [stale, state.cursor, fetchPage, onError])

  const applyDelete = useCallback((id: number) => {
    setState((s) => ({
      ...s,
      groups: s.groups
        .map((g) => ({ ...g, tasks: g.tasks.filter((t) => t.id !== id) }))
        .filter((g) => g.tasks.length > 0),
    }))
  }, [])

  const applyUpdate = useCallback(
    (task: Task) => {
      const before = (a: string, b: string) => (descending ? a > b : a < b)
      setState((s) => {
        const home = s.groups.find((g) => g.tasks.some((t) => t.id === task.id))
        // Same date and still in scope: replace in place so the row doesn't jump.
        if (home && home.date === task.due_date && inScope(task)) {
          const groups = s.groups.map((g) =>
            g === home ? { ...g, tasks: g.tasks.map((t) => (t.id === task.id ? task : t)) } : g,
          )
          return { ...s, groups }
        }
        const rest = s.groups
          .map((g) => ({ ...g, tasks: g.tasks.filter((t) => t.id !== task.id) }))
          .filter((g) => g.tasks.length > 0)
        // Out of scope, or beyond what's loaded so far (it will appear on "Load more").
        if (!inScope(task) || (s.cursor !== null && before(s.cursor, task.due_date))) {
          return { ...s, groups: rest }
        }
        const target = rest.find((g) => g.date === task.due_date)
        const groups = target
          ? rest.map((g) => (g === target ? { ...g, tasks: [...g.tasks, task].sort(byCreated) } : g))
          : [...rest, { date: task.due_date, tasks: [task] }].sort((a, b) =>
              before(a.date, b.date) ? -1 : before(b.date, a.date) ? 1 : 0,
            )
        return { ...s, groups }
      })
    },
    [inScope, descending],
  )

  return {
    groups: stale ? [] : state.groups,
    hasMore: !stale && state.cursor !== null,
    loading: stale || loadingMore,
    loadMore,
    applyUpdate,
    applyDelete,
  }
}
