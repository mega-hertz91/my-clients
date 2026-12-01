import { format } from 'date-fns';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { getConfirmedBookings } from '@/shared/db/mock-data';
import { Skeleton } from '@/shared/ui';
import { ScheduleListWidget } from './_widgets/schedule-list.widget';

export const metadata: Metadata = {
  title: 'Расписание',
  description: 'Расписание подтверждённых записей мастера',
};

export default function SchedulePage() {
  const confirmedBookings = getConfirmedBookings();
  const today = format(new Date(), 'yyyy-MM-dd');

  return (
    <main className="min-h-full px-4 py-6">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold text-foreground">Расписание</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Список подтверждённых записей с группировкой по дням
        </p>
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
        <ScheduleListWidget initialBookings={confirmedBookings} today={today} />
      </Suspense>
    </main>
  );
}
