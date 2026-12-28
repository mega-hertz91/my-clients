import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Alert, AlertDescription, AlertTitle, Skeleton } from '@/shared/ui';

import { ContentWrapper, Header } from '../_components';
import { getLocationsAction, getProfileAction } from './_actions';
import { ProfileFormWidget, ProfileLocationsWidget } from './_widgets';

const title = 'Настройки профиля';

export const metadata: Metadata = {
  title,
  description: 'Личные данные, локации и параметры записи пользователя',
};

async function ProfileContent() {
  const [profileResult, locationsResult] = await Promise.all([
    getProfileAction(),
    getLocationsAction(),
  ]);

  if (!profileResult.success) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Ошибка загрузки</AlertTitle>
        <AlertDescription>{profileResult.error}</AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-8">
      <ProfileFormWidget initialProfile={profileResult.data} />
      {locationsResult.success ? (
        <ProfileLocationsWidget initialLocations={locationsResult.data} />
      ) : (
        <Alert variant="destructive">
          <AlertTitle>Ошибка загрузки локаций</AlertTitle>
          <AlertDescription>{locationsResult.error}</AlertDescription>
        </Alert>
      )}
    </div>
  );
}

export default function ProfilePage() {
  return (
    <main className="min-h-full">
      <Suspense>
        <Header title={title} />
      </Suspense>

      <ContentWrapper>
        <Suspense
          fallback={
            <div className="space-y-4" role="status">
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-64 w-full" />
              <Skeleton className="h-32 w-full" />
            </div>
          }
        >
          <ProfileContent />
        </Suspense>
      </ContentWrapper>
    </main>
  );
}
