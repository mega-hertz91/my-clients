'use client'

import { CalendarClock, Clock, MoreHorizontal, Trash2 } from 'lucide-react'
import { useRef } from 'react'

import { Button } from '@/components/ui/button'

import type { ScheduleEntry } from '../_lib/demo-entries'

export function EntryCard({
  entry,
  open,
  onOpenChange,
}: {
  entry: ScheduleEntry
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const touchStart = useRef<{ x: number; y: number } | null>(null)
  const actionsId = `actions-${entry.id}`

  return (
    <article
      role="listitem"
      className="space-y-3 rounded-xl border bg-card p-3"
      style={{ touchAction: 'pan-y' }}
      onTouchStart={(event) => {
        if (event.touches.length !== 1 || (event.target instanceof Element && event.target.closest('a, button'))) {
          touchStart.current = null
          return
        }
        touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY }
      }}
      onTouchEnd={(event) => {
        if (!touchStart.current || event.changedTouches.length !== 1) return
        const dx = event.changedTouches[0].clientX - touchStart.current.x
        const dy = event.changedTouches[0].clientY - touchStart.current.y
        touchStart.current = null
        if (Math.abs(dx) >= 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
          onOpenChange(dx > 0)
        }
      }}
      onTouchCancel={() => { touchStart.current = null }}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-2 rounded bg-primary px-2 py-0.5 text-sm text-secondary">
          <Clock className="size-4" aria-hidden="true" />
          <time>{entry.time}</time>
        </p>
        <div className="flex items-center gap-1">
          <p className="text-sm text-muted-foreground">{entry.service}</p>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Действия записи: ${entry.client}, ${entry.time}`}
            aria-expanded={open}
            aria-controls={actionsId}
            onClick={() => onOpenChange(!open)}
          >
            <MoreHorizontal aria-hidden="true" />
          </Button>
        </div>
      </div>
      <hr />
      <div className="flex justify-between gap-2">
        <p className="font-medium">{entry.client}</p>
        {entry.phone && <a href={`tel:${entry.phone}`} className="text-sm underline">{entry.phone}</a>}
      </div>
      {entry.comment && <p className="text-sm text-muted-foreground">{entry.comment}</p>}
      <div id={actionsId} hidden={!open}>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" disabled aria-label={`Перенести запись: ${entry.client}, ${entry.time}`}>
            <CalendarClock aria-hidden="true" />
            Перенести
          </Button>
          <Button variant="outline" size="sm" disabled aria-label={`Удалить запись: ${entry.client}, ${entry.time}`}>
            <Trash2 aria-hidden="true" />
            Удалить
          </Button>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">Перенос и удаление записей пока недоступны.</p>
      </div>
    </article>
  )
}
