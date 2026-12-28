import { Suspense } from 'react';
import { Skeleton } from '@/shared/ui';
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert';
import { getRequestStatusCountsAction } from '../_actions/requests.actions';
import { BookingStatusFilter } from '../_components';

export const BookingStatusFilterWidget = async () => {
  const result = await getRequestStatusCountsAction();

  if (!result.success) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Ошибка при получении данных</AlertTitle>
        <AlertDescription>{result.error}</AlertDescription>
      </Alert>
    );
  }

  return (
    <Suspense fallback={<Skeleton className="mt-3 h-10 w-full rounded-lg" />}>
      <BookingStatusFilter items={result.data} />
    </Suspense>
  );
};
