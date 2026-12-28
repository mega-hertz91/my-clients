'use client';

import Link from 'next/link';
import { ExternalLink } from 'lucide-react';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { Badge } from '@/shared/ui';
import { ROLE_LABELS, type Profile } from '../_types';

interface ProfileSummaryProps {
  profile: Profile;
}

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
}

export function ProfileSummary({ profile }: ProfileSummaryProps) {
  const createdLabel = format(new Date(profile.createdAt), 'd MMM yyyy', {
    locale: ru,
  });
  const avatarSrc = profile.avatarUrl ?? '';

  return (
    <div className="flex items-center gap-3.5 rounded-lg border border-border bg-card p-3.5">
      <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-muted text-sm font-semibold text-muted-foreground">
        {avatarSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={avatarSrc}
            alt={profile.fullName}
            className="size-full object-cover"
          />
        ) : (
          <span>{getInitials(profile.fullName)}</span>
        )}
      </div>

      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="truncate text-sm font-semibold text-foreground">
            {profile.fullName}
          </span>
          <Badge variant="outline">{ROLE_LABELS[profile.role]}</Badge>
          <Badge variant={profile.isActive ? 'default' : 'secondary'}>
            {profile.isActive ? 'Активен' : 'Неактивен'}
          </Badge>
        </div>
        <p className="truncate text-xs text-muted-foreground">
          @{profile.username} · В системе с {createdLabel}
        </p>
        <Link
          href={`/booking/${profile.slug}`}
          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          <span>/booking/{profile.slug}</span>
          <ExternalLink className="size-3" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
