export type ScheduleEntry = {
  id: string
  date: string
  time: string
  client: string
  service: string
  phone?: string
  comment?: string
}

export const demoEntryCount = 200

export function getDemoEntries(date: string, offset: number, limit: number): ScheduleEntry[] {
  const count = Math.max(0, Math.min(limit, demoEntryCount - offset))
  return Array.from({ length: count }, (_, index) => {
    const position = offset + index
    const id = `${date}-${position}`
    if (position === 0) {
      return { id, date, time: '10:00', client: 'Анна', service: 'Консультация', phone: '+7 900 000-00-00', comment: 'Первый визит' }
    }
    if (position === 1) {
      return { id, date, time: '14:00', client: 'Мария', service: 'Услуга' }
    }
    const minutes = 14 * 60 + position - 1
    const time = `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
    return { id, date, time, client: `Демо-клиент ${position - 1}`, service: 'Услуга' }
  })
}
