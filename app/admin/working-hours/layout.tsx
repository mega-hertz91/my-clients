import { Suspense } from 'react';
import { ContentWrapper, Header } from '../_components';
import { WorkingHoursNav } from './_components';

export default function WorkingHoursLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="flex min-h-[calc(100svh-5rem-env(safe-area-inset-bottom))] flex-col">
      <Suspense>
        <Header title="График работы">
          <WorkingHoursNav />
        </Header>
      </Suspense>

      <ContentWrapper className="flex flex-1 flex-col">
        {children}
      </ContentWrapper>
    </main>
  );
}
