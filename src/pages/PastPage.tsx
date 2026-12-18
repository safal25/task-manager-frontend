import { useCallback } from 'react'
import { api } from '../api'
import { today as getToday } from '../dates'
import { GroupedTaskTables } from '../components/GroupedTaskTables'
import { usePagedGroups } from '../hooks/usePagedGroups'
import type { Task } from '../types'

const fetchPage = (cursor: string | null) => api.past({ cursor })

export function PastPage() {
  const today = getToday()
  const inScope = useCallback((t: Task) => t.due_date < today, [today])
  const paged = usePagedGroups({ fetchPage, inScope, descending: true })
  return (
    <>
      <div className="page-head">
        <h2>Past tasks</h2>
      </div>
      <GroupedTaskTables paged={paged} today={today} emptyText="No past tasks." />
    </>
  )
}
