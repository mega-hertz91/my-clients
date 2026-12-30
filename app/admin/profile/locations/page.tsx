import type { Metadata } from 'next';
import type { User } from 'next-auth';
import { Suspense } from 'react';
import { Alert, AlertDescription, AlertTitle, Skeleton } from '@/shared/ui';
import { getCurrentUser } from '@/shared/lib';
import { redirect } from 'next/navigation';

import { ProfileLocationsWidget } from '../_widgets';
import { getLocationsAction } from '../_actions/location.actions';

export const metadata: Metadata = {
  title: 'Локации',
  description: 'Адреса приёма и часовые пояса мастера',
};

export default async function ProfileLocationsPage() {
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

async function LocationsContent() {
  const result = await getLocationsAction();

  switch (result.success) {
    case true:
      if (!result?.data) return (
        <Alert variant="destructive">
          <AlertTitle>Ошибка загрузки локаций</AlertTitle>
          <AlertDescription>Локации не найдены</AlertDescription>
        </Alert>
      );

      return <ProfileLocationsWidget initialLocations={result.data} user={user} />;
    case false:
      return (
        <Alert variant="destructive">
          <AlertTitle>Ошибка загрузки локаций</AlertTitle>
          <AlertDescription>Произошла неизвестная ошибка</AlertDescription>
        </Alert>
      );
  }
}
