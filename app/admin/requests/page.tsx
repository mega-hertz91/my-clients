import type { Metadata } from 'next';
import { Suspense } from 'react';

import { Skeleton } from '@/shared/ui';

import { BookingStatusFilterWidget, RequestsListWidget } from './_widgets/';
import { ContentWrapper, Header } from '../_components/';
const title = 'Заявки';
const description = 'Входящие онлайн-заявки клиентов с фильтрацией и подтверждением';

export const metadata: Metadata = {
  title,
  description,
};

export default async function RequestsPage({ searchParams }: { searchParams: Promise<Record<string, string | null>> }) {
  return (
    <main className="min-h-full">
      <Suspense>
        <Header title={title}>
          <div className="py-4">
            <BookingStatusFilterWidget searchParams={searchParams} />
          </div>
        </Header>
      </Suspense>
      <ContentWrapper>
        <Suspense
          fallback={
            <div className="space-y-4" role="status">
              <Skeleton className="h-10 w-48" />
              <Skeleton className="h-28 w-full" />
              <Skeleton className="h-28 w-full" />
            </div>
          }
        >
          <RequestsListWidget searchParams={searchParams} />
        </Suspense>
      </ContentWrapper>
    </main>
  );
}
