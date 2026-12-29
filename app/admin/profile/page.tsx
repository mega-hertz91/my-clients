import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Alert, AlertDescription, AlertTitle, Skeleton } from '@/shared/ui';
import { getProfileAction } from './_actions';
import { ProfileFormWidget } from './_widgets';

export const metadata: Metadata = {
  title: 'Профиль',
  description: 'Личные данные, тема и параметры записи',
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
    <Suspense
      fallback={
        <div className="space-y-4" role="status">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      }
    >
      <ProfileContent />
    </Suspense>
  );
}
