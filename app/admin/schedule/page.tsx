import type { Metadata } from 'next'
import { Suspense } from 'react'

import { Schedule } from './_components/schedule'

export const metadata: Metadata = {
  title: 'Расписание',
  description: 'Расписание записей мастера',
}

export default function SchedulePage() {
  return (
    <main className="min-h-full px-4 py-6">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold">Расписание</h1>
        <p className="mt-1 text-sm text-muted-foreground">Демонстрационные записи на месяц вперёд</p>
      </header>
      <Suspense fallback={<p className="text-sm text-muted-foreground" role="status">Загрузка расписания...</p>}>
        <Schedule />
      </Suspense>
    </main>
  )
}
