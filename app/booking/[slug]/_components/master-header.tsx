import { Phone } from 'lucide-react';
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
    <header className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-start gap-3.5">
        <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-muted text-base font-semibold text-muted-foreground">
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

        <div className="min-w-0 flex-1 space-y-1">
          <h1 className="text-lg font-semibold leading-tight text-foreground">
            {master.fullName}
          </h1>
          {master.bio && (
            <p className="text-xs leading-relaxed text-muted-foreground">
              {master.bio}
            </p>
          )}
          {master.phone && (
            <a
              href={`tel:${master.phone}`}
              className="inline-flex items-center gap-1.5 pt-0.5 text-xs font-medium text-primary hover:underline"
            >
              <Phone className="size-3.5 shrink-0" aria-hidden="true" />
              <span>{master.phone}</span>
            </a>
          )}
        </div>
      </div>
    </header>
  );
}
