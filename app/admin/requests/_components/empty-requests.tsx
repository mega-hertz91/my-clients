import { Inbox } from 'lucide-react';

interface EmptyRequestsProps {
  filterLabel?: string;
}

export function EmptyRequests({ filterLabel }: EmptyRequestsProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border p-8 text-center bg-card">
      <div className="rounded-full bg-muted p-3 text-muted-foreground">
        <Inbox className="size-6" aria-hidden="true" />
      </div>
      <h3 className="mt-3 text-sm font-semibold text-foreground">Заявок не найдено</h3>
      <p className="mt-1 text-xs text-muted-foreground max-w-sm">
        {filterLabel
          ? `Нет заявок в категории «${filterLabel}».`
          : 'Новые онлайн-заявки от клиентов будут отображаться здесь.'}
      </p>
    </div>
  );
}
