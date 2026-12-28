import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Alert, AlertDescription, AlertTitle, Skeleton } from '@/shared/ui';

import { getWeeklyScheduleAction } from './_actions';
import { WeeklyScheduleWidget } from './_widgets';

export const metadata: Metadata = {
  title: 'График работы',
  description: 'Базовое недельное расписание мастера',
};

async function WeeklyScheduleContent() {
  const result = await getWeeklyScheduleAction();

  if (!result.success) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Ошибка загрузки</AlertTitle>
        <AlertDescription>{result.error}</AlertDescription>
      </Alert>
    );
  }

  return <WeeklyScheduleWidget initialSchedule={result.data} />;
}

export default function WorkingHoursPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-3" role="status">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      }
    >
      <WeeklyScheduleContent />
    </Suspense>
  );
}
