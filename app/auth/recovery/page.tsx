import Link from 'next/link'

import { Button } from "@/shared/components/ui/button"

import { PageTemplate, FormTemplate } from "../_components"
import { HorizontalLineWithText } from "@/shared/components/ui/horizontal-line"
import { recovery } from '../_actions'
import { scheme } from '../_types/recovery-form.config'
import { Suspense } from 'react'

export default async function RecoveryPassword() {
  return (
    <PageTemplate title={scheme.title ?? ''}>
      <Suspense fallback={<div>Loading...</div>}>
        <FormTemplate schema={scheme} action={recovery} />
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
