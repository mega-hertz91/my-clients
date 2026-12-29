'use client';

import { useRef, useState } from 'react';
import { Trash2, XCircle } from 'lucide-react';
import { cn } from '@/shared/lib/utils';

const ACTION_WIDTH = 92;
const OPEN_THRESHOLD = 46;

interface SwipeableRowProps {
  children: React.ReactNode;
  actionLabel?: string;
  actionIcon?: 'cancel' | 'delete';
  disabled?: boolean;
  className?: string;
  onSwipeAction?: () => void;
  onTap?: () => void;
}

export function SwipeableRow({
  children,
  actionLabel = 'Отменить',
  actionIcon = 'cancel',
  disabled = false,
  className,
  onSwipeAction,
  onTap,
}: SwipeableRowProps) {
  const [offsetX, setOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startRef = useRef({ x: 0, y: 0, initialOffset: 0, tracking: false, horizontal: false });
  const didSwipeRef = useRef(false);

  const canSwipe = Boolean(onSwipeAction) && !disabled;
  const Icon = actionIcon === 'delete' ? Trash2 : XCircle;

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!canSwipe || e.touches.length !== 1) return;
    didSwipeRef.current = false;
    startRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
      initialOffset: offsetX,
      tracking: true,
      horizontal: false,
    };
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const s = startRef.current;
    if (!s.tracking || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - s.x;
    const dy = e.touches[0].clientY - s.y;

    if (!s.horizontal) {
      if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 6) {
        s.tracking = false;
        return;
      }
      if (Math.abs(dx) > 8) {
        s.horizontal = true;
        didSwipeRef.current = true;
        setIsDragging(true);
      } else {
        return;
      }
    }

    const next = Math.max(0, Math.min(ACTION_WIDTH + 12, s.initialOffset + dx));
    setOffsetX(next);
  };

  const handleTouchEnd = () => {
    if (!startRef.current.tracking) return;
    startRef.current.tracking = false;
    setIsDragging(false);
    setOffsetX((prev) => (prev >= OPEN_THRESHOLD ? ACTION_WIDTH : 0));
  };

  const handleContentClick = () => {
    if (didSwipeRef.current) {
      didSwipeRef.current = false;
      return;
    }
    if (offsetX > 0) {
      setOffsetX(0);
      return;
    }
    onTap?.();
  };

  return (
    <div className={cn('relative overflow-hidden', className)}>
      {canSwipe && (
        <div className="absolute inset-y-0 left-0 flex w-[92px] items-stretch bg-destructive text-destructive-foreground">
          <button
            type="button"
            disabled={disabled}
            onClick={(e) => {
              e.stopPropagation();
              setOffsetX(0);
              onSwipeAction?.();
            }}
            className="flex flex-1 flex-col items-center justify-center gap-1 px-2 text-xs font-medium"
          >
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            <span>{actionLabel}</span>
          </button>
        </div>
      )}

      <div
        role={onTap ? 'button' : undefined}
        tabIndex={onTap ? 0 : undefined}
        onClick={handleContentClick}
        onKeyDown={
          onTap
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onTap();
                }
              }
            : undefined
        }
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        style={{ transform: offsetX > 0 ? `translateX(${offsetX}px)` : undefined }}
        className={cn(
          'relative z-[1] bg-card',
          !isDragging && 'transition-transform duration-200 ease-out',
          onTap && 'cursor-pointer'
        )}
      >
        {children}
      </div>
    </div>
  );
}
