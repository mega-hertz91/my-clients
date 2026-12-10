import { Suspense } from 'react'

import { AdminShell } from './_components/'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div lang="ru">{children}</div>}>
      <AdminShell>
        {children}
      </AdminShell>
    </Suspense>
  )
}
