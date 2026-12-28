import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { Alert, AlertDescription, AlertTitle, Skeleton } from '@/shared/ui';
import { getPublicMasterDataAction } from './_actions';
import { MasterHeader } from './_components';
import { BookingFlowWidget } from './_widgets';

interface BookingPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: BookingPageProps): Promise<Metadata> {
  const { slug } = await params;
  const result = await getPublicMasterDataAction(slug);

  if (!result.success || !result.data) {
    return { title: 'Онлайн-запись' };
  }

  return {
    title: `Запись к ${result.data.master.fullName}`,
    description:
      result.data.master.bio ??
      `Онлайн-запись к мастеру ${result.data.master.fullName}`,
  };
}

async function BookingPageContent({ params }: BookingPageProps) {
  const { slug } = await params;
  const result = await getPublicMasterDataAction(slug);

  if (!result.success) {
    return (
      <div className="p-4">
        <Alert variant="destructive">
          <AlertTitle>Ошибка загрузки</AlertTitle>
          <AlertDescription>{result.error}</AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!result.data) {
    notFound();
  }

  const { master, locations, services } = result.data;
  const isUnavailable = locations.length === 0 || services.length === 0;

  if (isUnavailable) {
    return (
      <div className="flex h-full flex-col">
        <MasterHeader master={master} />
        <div className="p-4">
          <Alert>
            <AlertTitle>Онлайн-запись временно недоступна</AlertTitle>
            <AlertDescription>
              Мастер ещё не добавил активные услуги или локации для записи.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  return <BookingFlowWidget data={result.data} />;
}

export default function PublicBookingPage({ params }: BookingPageProps) {
  return (
    <main className="flex h-svh flex-col overflow-hidden">
      <Suspense
        fallback={
          <div className="flex h-full flex-col justify-between p-4" role="status">
            <div className="space-y-3">
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-28 w-full" />
            </div>
            <Skeleton className="h-14 w-full" />
          </div>
        }
      >
        <BookingPageContent params={params} />
      </Suspense>
    </main>
  );
}
