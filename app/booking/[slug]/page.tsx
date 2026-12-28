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
      <Alert variant="destructive">
        <AlertTitle>Ошибка загрузки</AlertTitle>
        <AlertDescription>{result.error}</AlertDescription>
      </Alert>
    );
  }

  if (!result.data) {
    notFound();
  }

  const { master, locations, services } = result.data;
  const isUnavailable = locations.length === 0 || services.length === 0;

  return (
    <div className="space-y-6">
      <MasterHeader master={master} />

      {isUnavailable ? (
        <Alert>
          <AlertTitle>Онлайн-запись временно недоступна</AlertTitle>
          <AlertDescription>
            Мастер ещё не добавил активные услуги или локации для записи.
          </AlertDescription>
        </Alert>
      ) : (
        <BookingFlowWidget data={result.data} />
      )}
    </div>
  );
}

export default function PublicBookingPage({ params }: BookingPageProps) {
  return (
    <main className="min-h-svh px-4 py-6 pb-[calc(6.5rem+env(safe-area-inset-bottom))]">
      <Suspense
        fallback={
          <div className="space-y-4" role="status">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-44 w-full" />
          </div>
        }
      >
        <BookingPageContent params={params} />
      </Suspense>
    </main>
  );
}
