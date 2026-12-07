import type { Metadata } from 'next';
import { Suspense } from 'react';
import { getConfirmedBookings } from '@/shared/db/mock-data';
import { Skeleton } from '@/shared/ui';
import { ScheduleListWidget } from './_widgets/schedule-list.widget';
import { ContentWrapper, Header } from '../_components/';

const title = 'Расписание';

export const metadata: Metadata = {
  title,
  description: 'Список подтверждённых записей с группировкой по дням',
};

export default async function SchedulePage() {
  const confirmedBookings = getConfirmedBookings();

  return (
    <main className="min-h-full">
      <Header title={title} />

      <ContentWrapper>
        <Suspense
          fallback={
            <div className="space-y-4" role="status">
              <Skeleton className="h-10 w-48" />
              <Skeleton className="h-28 w-full" />
              <Skeleton className="h-28 w-full" />
            </div>
          }
        >
          <ScheduleListWidget initialBookings={confirmedBookings} />
        </Suspense>
      </ContentWrapper>
    </main>
  );
}
