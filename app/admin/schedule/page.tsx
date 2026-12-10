import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Skeleton } from '@/shared/ui';
import { ContentWrapper, Header } from '../_components/';
import { BookingConfirmedData } from './_data';

const title = 'Расписание';

export const metadata: Metadata = {
  title,
  description: 'Список подтверждённых записей с группировкой по дням',
};

export default async function SchedulePage() {

  return (
    <main className="min-h-full">
      <Suspense>
        <Header title={title} />
      </Suspense>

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
          <BookingConfirmedData />
        </Suspense>
      </ContentWrapper>
    </main>
  );
}
