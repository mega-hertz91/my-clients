'use client'

import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import { useSearchParams } from 'next/navigation'
import { useEffect, useSyncExternalStore } from 'react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

import { addDays, endOfSchedule, formatDate, isAvailableDate, localDateKey, monthDays } from '../_lib/calendar'
import { EntriesList } from './entries-list'

const weekdays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']

function subscribeToToday(onChange: () => void) {
  let timer: ReturnType<typeof setTimeout>

  function update() {
    clearTimeout(timer)
    onChange()
    const tomorrow = new Date()
    tomorrow.setHours(24, 0, 1, 0)
    timer = setTimeout(update, tomorrow.getTime() - Date.now())
  }

  update()
  document.addEventListener('visibilitychange', update)
  return () => {
    clearTimeout(timer)
    document.removeEventListener('visibilitychange', update)
  }
}

function getToday() {
  return localDateKey(new Date())
}

export function Schedule() {
  const today = useSyncExternalStore(subscribeToToday, getToday, () => '')

  if (!today) {
    return <p className="text-sm text-muted-foreground" role="status">Загрузка расписания...</p>
  }

  return <ScheduleCalendar key={today} today={today} />
}

function ScheduleCalendar({ today }: { today: string }) {
  const searchParams = useSearchParams()
  const dateParam = searchParams.get('date')
  const end = endOfSchedule(today)
  const firstMonth = today.slice(0, 7)
  const lastMonth = end.slice(0, 7)
  const selected = dateParam && isAvailableDate(dateParam, today) ? dateParam : today
  const month = selected.slice(0, 7)

  useEffect(() => {
    const url = new URL(window.location.href)
    if (!url.searchParams.has('date')) {
      url.searchParams.set('date', today)
      window.history.replaceState(null, '', url)
    }
  }, [today, dateParam])

  function selectDate(date: string) {
    const url = new URL(window.location.href)
    if (url.searchParams.get('date') === date) return
    url.searchParams.set('date', date)
    window.history.pushState(null, '', url)
  }

  const entries = [
    { id: 'demo-elena', date: addDays(today, 3), time: '12:00', client: 'Елена', service: 'Консультация', phone: '+7 900 000-00-01' },
    { id: 'demo-olga', date: addDays(today, 10), time: '15:30', client: 'Ольга', service: 'Услуга', comment: 'Повторный визит' },
  ]
  const selectedEntries = entries.filter((entry) => entry.date === selected)

  return (
    <div className="space-y-6">
      {dateParam !== null && !isAvailableDate(dateParam, today) && (
        <p role="status" className="text-sm text-muted-foreground">
          Дата в ссылке некорректна или недоступна. Показано расписание на сегодня.
        </p>
      )}
      <section aria-label="Календарь расписания" className="rounded-xl border bg-card p-4">
        <div className="mb-4 flex items-center justify-between gap-2">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Предыдущий месяц"
            disabled={month === firstMonth}
            onClick={() => selectDate(today)}
          >
            <ChevronLeft />
          </Button>
          <h2 className="text-base font-semibold capitalize" aria-live="polite">
            {formatDate(`${month}-01`, { month: 'long', year: 'numeric' })}
          </h2>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Следующий месяц"
            disabled={month === lastMonth}
            onClick={() => selectDate(`${lastMonth}-01`)}
          >
            <ChevronRight />
          </Button>
        </div>
        <div className="grid grid-cols-7 text-center text-xs text-muted-foreground" aria-hidden="true">
          {weekdays.map((day) => <span key={day} className="py-2">{day}</span>)}
        </div>
        <div className="grid grid-cols-7">
          {monthDays(month).map((day, index) => day ? (
            <div className="flex justify-center" key={day}>
              <Button
                type="button"
                variant={day === selected ? 'default' : 'ghost'}
                className={cn('relative size-10 rounded-full p-0', day === today && day !== selected && 'border')}
                disabled={day < today || day > end}
                aria-label={formatDate(day, { day: 'numeric', month: 'long', year: 'numeric' })}
                aria-pressed={day === selected}
                aria-current={day === today ? 'date' : undefined}
                onClick={() => selectDate(day)}
              >
                {Number(day.slice(-2))}
                {(day === today || entries.some((entry) => entry.date === day)) && (
                  <span aria-hidden="true" className="absolute bottom-1 size-1 rounded-full bg-current" />
                )}
              </Button>
            </div>
          ) : <span key={`empty-${index}`} />)}
        </div>
      </section>

      <section aria-labelledby="selected-day">
        <div className="mb-3 flex items-center gap-2">
          <CalendarDays className="size-5 text-muted-foreground" aria-hidden="true" />
          <h2 id="selected-day" className="text-base">
            {formatDate(selected, { day: 'numeric', month: 'long', weekday: 'long' })}
          </h2>
        </div>
        <EntriesList key={selected} date={selected} demo={selected === today} entries={selectedEntries} />
      </section>
    </div>
  )
}
