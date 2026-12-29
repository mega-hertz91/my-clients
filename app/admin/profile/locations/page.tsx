import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Alert, AlertDescription, AlertTitle, Skeleton } from '@/shared/ui';
import { getLocationsAction } from '../_actions';
import { ProfileLocationsWidget } from '../_widgets';

export const metadata: Metadata = {
  title: 'Локации',
  description: 'Адреса приёма и часовые пояса мастера',
};

async function LocationsContent() {
  const result = await getLocationsAction();

  if (!result.success) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Ошибка загрузки локаций</AlertTitle>
        <AlertDescription>{result.error}</AlertDescription>
      </Alert>
    );
  }

  return <ProfileLocationsWidget initialLocations={result.data} />;
}

export default function ProfileLocationsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-3" role="status">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      }
    >
      <LocationsContent />
    </Suspense>
  );
}
