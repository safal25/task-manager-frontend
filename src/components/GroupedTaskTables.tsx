import { formatLong } from '../dates'
import type { PagedGroups } from '../hooks/usePagedGroups'
import { TaskTable } from './TaskTable'

interface Props {
  paged: PagedGroups
  today: string
  emptyText: string
}

export function GroupedTaskTables({ paged, today, emptyText }: Props) {
  const { groups, hasMore, loading, loadMore, applyUpdate, applyDelete } = paged
  if (!loading && groups.length === 0) return <p className="empty">{emptyText}</p>
  return (
    <>
      {groups.map((g) => (
        <section key={g.date} className="group">
          <h2>{formatLong(g.date)}</h2>
          <TaskTable tasks={g.tasks} today={today} onUpdated={applyUpdate} onDeleted={applyDelete} />
        </section>
      ))}
      {loading ? (
        <p className="empty">Loading…</p>
      ) : (
        hasMore && (
          <button className="secondary load-more" onClick={loadMore}>
            Load more
          </button>
        )
      )}
    </>
  )
}
