import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Alert, AlertDescription, AlertTitle, Skeleton } from '@/shared/ui';

import { ContentWrapper, Header } from '../_components';
import { getWorkingHoursAction } from './_actions';
import { TimeOffsWidget, WeeklyScheduleWidget } from './_widgets';

const title = 'График работы';

export const metadata: Metadata = {
  title,
  description: 'Базовое недельное расписание и отгулы мастера',
};

async function WorkingHoursContent() {
  const result = await getWorkingHoursAction();

  if (!result.success) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Ошибка загрузки</AlertTitle>
        <AlertDescription>{result.error}</AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-8">
      <WeeklyScheduleWidget initialSchedule={result.data.schedule} />
      <TimeOffsWidget initialTimeOffs={result.data.timeOffs} />
    </div>
  );
}

export default function WorkingHoursPage() {
  return (
    <main className="min-h-full">
      <Suspense>
        <Header title={title} />
      </Suspense>

      <ContentWrapper>
        <Suspense
          fallback={
            <div className="space-y-4" role="status">
              <Skeleton className="h-8 w-56" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          }
        >
          <WorkingHoursContent />
        </Suspense>
      </ContentWrapper>
    </main>
  );
}
