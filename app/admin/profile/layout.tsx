import { Suspense } from 'react';
import { ContentWrapper, Header } from '../_components';
import { ProfileNav } from './_components';

export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="flex min-h-[calc(100svh-5rem-env(safe-area-inset-bottom))] flex-col">
      <Suspense>
        <Header title="Настройки">
          <ProfileNav />
        </Header>
      </Suspense>

      <ContentWrapper className="flex flex-1 flex-col">
        {children}
      </ContentWrapper>
    </main>
  );
}
