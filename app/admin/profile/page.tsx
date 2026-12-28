import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Alert, AlertDescription, AlertTitle, Skeleton } from '@/shared/ui';

import { ContentWrapper, Header } from '../_components';
import { getProfileAction } from './_actions';
import { ProfileFormWidget } from './_widgets';

const title = 'Настройки профиля';

export const metadata: Metadata = {
  title,
  description: 'Личные данные и параметры записи пользователя',
};

async function ProfileContent() {
  const result = await getProfileAction();

  if (!result.success) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Ошибка загрузки</AlertTitle>
        <AlertDescription>{result.error}</AlertDescription>
      </Alert>
    );
  }

  return <ProfileFormWidget initialProfile={result.data} />;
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
