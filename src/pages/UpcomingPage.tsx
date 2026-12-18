import { useCallback, useEffect, useState } from 'react'
import { api } from '../api'
import { addDays, today as getToday } from '../dates'
import { GroupedTaskTables } from '../components/GroupedTaskTables'
import { usePagedGroups } from '../hooks/usePagedGroups'
import type { Task } from '../types'

export function UpcomingPage() {
  const today = getToday()
  const [query, setQuery] = useState('')
  const [q, setQ] = useState('') // debounced
  const [date, setDate] = useState('')

  useEffect(() => {
    const id = setTimeout(() => setQ(query.trim()), 300)
    return () => clearTimeout(id)
  }, [query])

  const fetchPage = useCallback(
    (cursor: string | null) => api.upcoming({ q, date, cursor }),
    [q, date],
  )
  const inScope = useCallback(
    (t: Task) =>
      t.due_date > today &&
      (!q || t.title.toLowerCase().includes(q.toLowerCase())) &&
      (!date || t.due_date === date),
    [today, q, date],
  )
  const paged = usePagedGroups({ fetchPage, inScope, descending: false })
  const filtered = q !== '' || date !== ''

  return (
    <>
      <div className="page-head">
        <h2>Upcoming tasks</h2>
        <div className="search">
          <input
            type="search"
            placeholder="Search by title…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search by title"
          />
          <input
            type="date"
            value={date}
            min={addDays(today, 1)}
            onChange={(e) => setDate(e.target.value)}
            aria-label="Filter by date"
          />
          {(query || date) && (
            <button
              className="link"
              onClick={() => {
                setQuery('')
                setQ('')
                setDate('')
              }}
            >
              Clear
            </button>
          )}
        </div>
      </div>
      <GroupedTaskTables
        paged={paged}
        today={today}
        emptyText={filtered ? 'No upcoming tasks match your search.' : 'No upcoming tasks.'}
      />
    </>
  )
}
