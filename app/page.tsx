'use client'

import { Button } from '@/shared/ui';
import { signIn } from 'next-auth/react'

export default function Home() {
  return (
    <div>
      <header className="">
        <nav className="flex justify-end py-2 items-center">
          <ul>
            <li>
              <Button onClick={() => signIn()}>Sign in</Button>
            </li>
            <li>

            </li>
          </ul>
        </nav>
      </header>
      <main>
        <section className="p-8 text-center bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px]">
          <h2 className="text-3xl font-semibold mb-6">Creating, building</h2>
          <p>System for online creating</p>
        </section>
      </main>
    </div>
  );
}
