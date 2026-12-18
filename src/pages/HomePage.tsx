import { useCallback, useEffect, useState } from 'react'
import { api } from '../api'
import { formatLong, today as getToday } from '../dates'
import { useOnError } from '../errors'
import { TaskTable } from '../components/TaskTable'
import type { Task } from '../types'

export function HomePage() {
  const [tasks, setTasks] = useState<Task[] | null>(null)
  const onError = useOnError()
  const today = getToday()

  // Server owns the ordering rules, so refetch after every change (the list is small).
  const refresh = useCallback(() => {
    api.homeTasks().then(setTasks).catch(onError)
  }, [onError])

  useEffect(refresh, [refresh])

  return (
    <>
      <div className="page-head">
        <h2>Today · {formatLong(today)}</h2>
        {tasks && (
          <p className="summary">
            {tasks.filter((t) => t.due_date < today).length} overdue ·{' '}
            {tasks.filter((t) => t.due_date === today && t.status === 'Completed').length} of{' '}
            {tasks.filter((t) => t.due_date === today).length} done today
          </p>
        )}
      </div>
      {tasks === null ? (
        <p className="empty">Loading…</p>
      ) : tasks.length === 0 ? (
        <p className="empty">Nothing due today. 🎉</p>
      ) : (
        <TaskTable tasks={tasks} today={today} showDate onUpdated={refresh} onDeleted={refresh} />
      )}
    </>
  )
}
