import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Alert, AlertDescription, AlertTitle, Skeleton } from '@/shared/ui';

import { getTimeOffsAction } from '../_actions';
import { TimeOffsWidget } from '../_widgets';

export const metadata: Metadata = {
  title: 'Отгулы',
  description: 'Отгулы и исключения графика мастера',
};

async function TimeOffsContent() {
  const result = await getTimeOffsAction();

  if (!result.success) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Ошибка загрузки</AlertTitle>
        <AlertDescription>{result.error}</AlertDescription>
      </Alert>
    );
  }

  return <TimeOffsWidget initialTimeOffs={result.data} />;
}

export default function TimeOffsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-3" role="status">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      }
    >
      <TimeOffsContent />
    </Suspense>
  );
}
