import { type Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'

import { Button } from '@/shared/components/ui/button'
import { HorizontalLineWithText } from '@/shared/components/ui/horizontal-line'

import { PageTemplate } from '../_components/'
import { scheme } from '../_types/sign-up-form.config'
import { SignUpWidget } from './_widgets'

export const metadata: Metadata = {
  title: scheme.title,
  description: 'Создание аккаунта в системе',
}

export default async function SignUpPage() {
  return (
    <PageTemplate title={scheme.title ?? ''}>
      <Suspense fallback={<div>Loading...</div>}>
        <SignUpWidget />
      </Suspense>
      <HorizontalLineWithText text="или" />
      <Button size="lg" variant="outline" className="w-full" nativeButton={false} render={
        <Link href="/auth/sign-in">Войти</Link>
      } />
    </PageTemplate>
  )
}
