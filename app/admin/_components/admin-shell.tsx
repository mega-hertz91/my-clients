'use client'

import { BarChart3, CalendarDays, ClipboardList, Clock3, UserRound } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

import { cn } from '@/shared/lib/utils'

const links = [
  { href: '/admin/schedule', label: 'Расписание', icon: CalendarDays },
  { href: '/admin/requests', label: 'Заявки', icon: ClipboardList },
  { href: '/admin/working-hours', label: 'График', icon: Clock3 },
  { href: '/admin/statistics', label: 'Статистика', icon: BarChart3 },
  { href: '/admin/profile', label: 'Настройки', icon: UserRound },
]

const refreshThreshold = 64

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const sectionKey = pathname.split('/').slice(0, 3).join('/')
  const contentRef = useRef<HTMLDivElement>(null)
  const [pullDistance, setPullDistance] = useState(0)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    const content = contentRef.current
    if (!content) return

    let startX = 0
    let startY = 0
    let distance = 0
    let tracking = false
    let pulling = false
    const previousOverscroll = document.documentElement.style.overscrollBehaviorY
    document.documentElement.style.overscrollBehaviorY = 'contain'

    function onStart(event: TouchEvent) {
      if (event.touches.length !== 1 || window.scrollY > 0) return
      let target = event.target instanceof Element ? event.target : null
      while (target && target !== content) {
        if (target.scrollTop > 0) return
        target = target.parentElement
      }
      startX = event.touches[0].clientX
      startY = event.touches[0].clientY
      distance = 0
      tracking = true
      pulling = false
    }

    function onMove(event: TouchEvent) {
      if (!tracking || event.touches.length !== 1 || window.scrollY > 0) return
      const deltaX = event.touches[0].clientX - startX
      const deltaY = event.touches[0].clientY - startY
      if (!pulling && Math.abs(deltaX) > Math.abs(deltaY)) {
        tracking = false
        return
      }
      if (deltaY <= 0) return
      pulling = true
      if (event.cancelable) event.preventDefault()
      distance = Math.min(deltaY / 2, 96)
      setPullDistance(distance)
    }

    function onEnd() {
      if (!tracking) return
      tracking = false
      setPullDistance(0)
      if (distance >= refreshThreshold) {
        setRefreshing(true)
        window.location.reload()
      }
    }

    function onCancel() {
      tracking = false
      setPullDistance(0)
    }

    content.addEventListener('touchstart', onStart, { passive: true })
    content.addEventListener('touchmove', onMove, { passive: false })
    content.addEventListener('touchend', onEnd)
    content.addEventListener('touchcancel', onCancel)
    return () => {
      document.documentElement.style.overscrollBehaviorY = previousOverscroll
      content.removeEventListener('touchstart', onStart)
      content.removeEventListener('touchmove', onMove)
      content.removeEventListener('touchend', onEnd)
      content.removeEventListener('touchcancel', onCancel)
    }
  }, [])

  return (
    <div lang="ru" className="min-h-svh pb-[calc(5rem+env(safe-area-inset-bottom))]">
      <div ref={contentRef}>
        {(pullDistance > 0 || refreshing) && (
          <div className="flex items-center justify-center py-3 text-sm text-muted-foreground" role="status">
            {refreshing ? 'Обновление...' : pullDistance >= refreshThreshold ? 'Отпустите для обновления' : 'Потяните вниз для обновления'}
          </div>
        )}
        <div key={sectionKey} className="motion-safe:animate-in motion-safe:fade-in motion-safe:duration-150">
          {children}
        </div>
      </div>

      <nav aria-label="Разделы приложения" className="fixed bottom-0 rounded-2xl left-1/2 z-10 w-12/12 max-w-xl -translate-x-1/2 bg-background/80 backdrop-blur border border-border/60">
        <ul className="grid grid-cols-5">
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`)
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex min-h-16 flex-col items-center justify-center gap-1 py-2 px-1 text-[0.67rem] font-medium transition-colors focus-visible:outline-2 rounded-xl focus-visible:outline-offset-[-2px] focus-visible:outline-ring',
                    active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  <Icon className="size-5" aria-hidden="true" />
                  <span className="text-center leading-tight">{label}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </div>
  )
}
