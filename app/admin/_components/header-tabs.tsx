'use client';

import Link from 'next/link';
import { cn } from '@/shared/lib/utils';
import { Badge } from '@/shared/ui';

export interface HeaderTabItem {
  key: string;
  href: string;
  label: string;
  isActive: boolean;
  badge?: number;
  scroll?: boolean;
}

interface HeaderTabsProps {
  items: HeaderTabItem[];
  ariaLabel: string;
}

/**
 * Единое сегментированное меню/фильтр в хедере админки:
 * при <= 1 элементе не рендерится; при >= 2 — располагает рядом с активным primary.
 */
export function HeaderTabs({ items, ariaLabel }: HeaderTabsProps) {
  if (items.length <= 1) return null;

  return (
    <nav
      aria-label={ariaLabel}
      className="mt-3 grid auto-cols-fr grid-flow-col gap-1 rounded-lg bg-muted p-1"
    >
      {items.map((item) => (
        <Link
          key={item.key}
          href={item.href}
          scroll={item.scroll}
          aria-current={item.isActive ? 'page' : undefined}
          className={cn(
            'flex items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-sm font-medium transition-colors',
            item.isActive
              ? 'bg-primary text-primary-foreground shadow-xs'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          <span className="truncate">{item.label}</span>
          {item.badge !== undefined && (
            <Badge
              variant="secondary"
              className={cn(
                'h-4 min-w-4 shrink-0 border-transparent px-1.5 py-0 text-xs tabular-nums',
                item.isActive && 'bg-primary-foreground/20 text-primary-foreground'
              )}
            >
              {item.badge}
            </Badge>
          )}
        </Link>
      ))}
    </nav>
  );
}
