import { Phone } from 'lucide-react';
import { Button } from '@/shared/ui';
import type { PublicMasterProfile } from '../_types';

interface MasterHeaderProps {
  master: PublicMasterProfile;
}

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
}

export function MasterHeader({ master }: MasterHeaderProps) {
  return (
    <header className="flex shrink-0 items-center gap-3 border-b border-border bg-card px-4 py-3">
      <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-muted text-xs font-semibold text-muted-foreground">
        {master.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={master.avatarUrl}
            alt={master.fullName}
            className="size-full object-cover"
          />
        ) : (
          <span>{getInitials(master.fullName)}</span>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <h1 className="truncate text-base font-semibold leading-tight text-foreground">
          {master.fullName}
        </h1>
        {master.bio && (
          <p className="line-clamp-1 text-xs text-muted-foreground">
            {master.bio}
          </p>
        )}
      </div>

      {master.phone && (
        <Button
          variant="ghost"
          size="icon"
          nativeButton={false}
          aria-label={`Позвонить: ${master.phone}`}
          title={master.phone}
          render={<a href={`tel:${master.phone}`} />}
        >
          <Phone className="size-4" />
        </Button>
      )}
    </header>
  );
}
