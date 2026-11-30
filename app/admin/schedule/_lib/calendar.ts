export function localDateKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function dateFromKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day))
}

function dateKey(date: Date): string {
  return date.toISOString().slice(0, 10)
}

export function addDays(key: string, days: number): string {
  const date = dateFromKey(key)
  date.setUTCDate(date.getUTCDate() + days)
  return dateKey(date)
}

export function endOfSchedule(key: string): string {
  const date = dateFromKey(key)
  const lastDay = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 2, 0)).getUTCDate()
  return dateKey(new Date(Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth() + 1,
    Math.min(date.getUTCDate(), lastDay),
  )))
}

export function isAvailableDate(key: string, today: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key) || key < today || key > endOfSchedule(today)) {
    return false
  }
  const date = new Date(`${key}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && dateKey(date) === key
}

export function monthDays(month: string): (string | null)[] {
  const firstDay = dateFromKey(`${month}-01`)
  const offset = (firstDay.getUTCDay() + 6) % 7
  const count = new Date(Date.UTC(firstDay.getUTCFullYear(), firstDay.getUTCMonth() + 1, 0)).getUTCDate()
  return [
    ...Array<null>(offset).fill(null),
    ...Array.from({ length: count }, (_, index) => addDays(`${month}-01`, index)),
  ]
}

export function formatDate(key: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat('ru-RU', { ...options, timeZone: 'UTC' }).format(dateFromKey(key))
}
