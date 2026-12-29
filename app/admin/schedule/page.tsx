import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Skeleton } from '@/shared/ui';

import { ContentWrapper, Header } from '../_components/';
import { ScheduleListWidget } from './_widgets';

const title = 'Расписание';

export const metadata: Metadata = {
  title,
  description: 'Список подтверждённых записей с группировкой по дням',
};

export default async function SchedulePage() {
  return (
    <main className="flex min-h-[calc(100svh-5rem-env(safe-area-inset-bottom))] flex-col">
      <Suspense
        fallback={
          <>
            <Header title={title} />
            <ContentWrapper className="space-y-4">
              <div className="space-y-4" role="status">
                <Skeleton className="h-10 w-48" />
                <Skeleton className="h-28 w-full" />
                <Skeleton className="h-28 w-full" />
              </div>
            </ContentWrapper>
          </>
        }
      >
        <ScheduleListWidget />
      </Suspense>
    </main>
  );
}
