import type { Metadata } from 'next';
import { Suspense } from 'react';
import { getConfirmedBookings } from '@/shared/db/mock-data';
import { Skeleton } from '@/shared/ui';
import { ScheduleListWidget } from './_widgets/schedule-list.widget';

export const metadata: Metadata = {
  title: 'Расписание',
  description: 'Список подтверждённых записей с группировкой по дням',
};

export default async function SchedulePage() {
  const confirmedBookings = getConfirmedBookings();

  return (
    <main className="min-h-full">
      <header className="mb-6 sticky top-0 bg-white/60 z-1000 p-4 backdrop-blur">
        <h1 className="text-2xl font-semibold text-foreground">Расписание</h1>
      </header>

      <Suspense
        fallback={
          <div className="space-y-4" role="status">
            <Skeleton className="h-10 w-48" />
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
          </div>
        }
      >
        <div className='px-4'>
          <ScheduleListWidget initialBookings={confirmedBookings} />
        </div>
      </Suspense>
    </main>
  );
}
