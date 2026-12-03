import Link from "next/link"

import { Button } from "@/shared/components/ui/button"
import { HorizontalLineWithText } from "@/shared/components/ui/horizontal-line"

import { PageTemplate, FormTemplate } from "../_components/"
import { signIn } from '../_actions'
import { scheme } from '../_types/sign-in-form.config'
import { Suspense } from "react"

export default async function SignInPage() {

  return (
    <PageTemplate title={scheme.title ?? ''}>
      <Suspense fallback={<div>Loading...</div>}>
        <FormTemplate schema={scheme} action={signIn} />
      </Suspense>
      <HorizontalLineWithText text="или" />
      <ul className="flex justify-between gap-x-4 [&>li]:w-6/12">
        <li>
          <Button size="lg" variant="outline" className="w-full" nativeButton={false} render={
            <Link href="/auth/sign-up">Создать аккаунт</Link>
          } />
        </li>
        <li>
          <Button size="lg" variant="outline" className="w-full" nativeButton={false} render={
            <Link href="/auth/recovery">Восстановить пароль</Link>
          } />
        </li>
      </ul>
    </PageTemplate>
  )
}
