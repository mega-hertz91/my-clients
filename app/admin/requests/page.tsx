import type { Metadata } from 'next';
import { Suspense } from 'react';
import { getRequests } from '@/shared/db/mock-data';
import { Skeleton } from '@/shared/ui';
import { RequestsListWidget } from './_widgets/requests-list.widget';
import { Header, ContentWrapper } from '../_components/';

const title = 'Заявки';
const description = 'Входящие онлайн-заявки клиентов с фильтрацией и подтверждением';

export const metadata: Metadata = {
  title,
  description,
};

export default function RequestsPage() {
  const requests = getRequests();

  return (
    <main className="min-h-full">
      <Header title={title} description={description} />
      <ContentWrapper>
        <Suspense
          fallback={
            <div className="space-y-4 px-4" role="status">
              <Skeleton className="h-10 w-64" />
              <Skeleton className="h-28 w-full" />
              <Skeleton className="h-28 w-full" />
            </div>
          }
        >
          <RequestsListWidget initialRequests={requests} />
        </Suspense>
      </ContentWrapper>
    </main>
  );
}
