import type { Metadata } from 'next';
import { Suspense } from 'react';
import { getRequests } from '@/shared/db/mock-data';
import { Skeleton } from '@/shared/ui';
import { RequestsListWidget } from './_widgets/requests-list.widget';

export const metadata: Metadata = {
  title: 'Заявки',
  description: 'Входящие онлайн-заявки клиентов с фильтрацией и подтверждением',
};

export default function RequestsPage() {
  const requests = getRequests();

  return (
    <main className="min-h-full px-4 py-6">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold text-foreground">Заявки</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Список входящих заявок с фильтрацией по статусу и сортировкой по дате создания
        </p>
      </header>

      <Suspense
        fallback={
          <div className="space-y-4" role="status">
            <Skeleton className="h-10 w-64" />
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
          </div>
        }
      >
        <RequestsListWidget initialRequests={requests} />
      </Suspense>
    </main>
  );
}

