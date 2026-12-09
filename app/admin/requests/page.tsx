import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Skeleton } from '@/shared/ui';
import { Header, ContentWrapper } from '../_components/';
import { BookingdData } from './_data';

const title = 'Заявки';
const description = 'Входящие онлайн-заявки клиентов с фильтрацией и подтверждением';

export const metadata: Metadata = {
  title,
  description,
};

export default async function RequestsPage() {
  return (
    <main className="min-h-full">
      <Suspense>
        <Header title={title} description={description} />
      </Suspense>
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
          <BookingdData />
        </Suspense>
      </ContentWrapper>
    </main>
  );
}
