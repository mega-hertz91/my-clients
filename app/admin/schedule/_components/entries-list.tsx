'use client'

import { useEffect, useRef, useState } from 'react'
import { Virtuoso } from 'react-virtuoso'

import { demoEntryCount, getDemoEntries, type ScheduleEntry } from '../_lib/demo-entries'
import { EntryCard } from './entry-card'

const pageSize = 15

export function EntriesList({ date, demo, entries }: { date: string; demo: boolean; entries: ScheduleEntry[] }) {
  const [loadedEntries, setLoadedEntries] = useState(() => demo ? getDemoEntries(date, 0, pageSize) : entries)
  const [openEntry, setOpenEntry] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const total = demo ? demoEntryCount : entries.length

  useEffect(() => () => {
    if (timer.current !== null) clearTimeout(timer.current)
  }, [])

  function loadMore() {
    if (!demo || timer.current !== null || loadedEntries.length >= total) return
    setLoading(true)
    timer.current = setTimeout(() => {
      setLoadedEntries((current) => [...current, ...getDemoEntries(date, current.length, pageSize)])
      setLoading(false)
      timer.current = null
    }, 250)
  }

  if (total === 0) {
    return (
      <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
        На этот день записей нет.
      </p>
    )
  }

  return (
    <>
      <Virtuoso
        useWindowScroll
        role="list"
        aria-label="Записи выбранного дня"
        data={loadedEntries}
        computeItemKey={(_, entry) => entry.id}
        endReached={loadMore}
        itemContent={(_, entry) => (
          <div className="pb-3">
            <EntryCard
              entry={entry}
              open={openEntry === entry.id}
              onOpenChange={(open) => setOpenEntry(open ? entry.id : null)}
            />
          </div>
        )}
      />
      {demo && (
        <p className="text-center text-xs text-muted-foreground" role="status">
          {loading ? 'Загрузка записей...' : `Демонстрационные записи: ${loadedEntries.length} из ${total}`}
        </p>
      )}
    </>
  )
}
