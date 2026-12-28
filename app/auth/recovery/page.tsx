import Link from 'next/link'
import { Suspense } from 'react'

import { Button } from "@/shared/components/ui/button"
import { HorizontalLineWithText } from "@/shared/components/ui/horizontal-line"

import { PageTemplate } from "../_components"
import { scheme } from '../_types/recovery-form.config'
import { RecoveryFormWidget } from './_widgets'

export default async function RecoveryPassword() {
  return (
    <PageTemplate title={scheme.title ?? ''}>
      <Suspense fallback={<div>Loading...</div>}>
        <RecoveryFormWidget />
      </Suspense>
      <HorizontalLineWithText text="или" />
      <ul className='flex justify-between [&>li]:w-6/12 [&>li]:text-center w-full gap-x-4'>
        <li>
          <Button render={
            <Link href="/auth/sign-in">Войти</Link>
          } variant="outline" nativeButton={false} className="w-full" />
        </li>
        <li>
          <Button render={
            <Link href="/auth/sign-up">Создать аккаунт</Link>
          } variant="outline" nativeButton={false} className="w-full" />
        </li>
      </ul>
    </PageTemplate>
  )
}
