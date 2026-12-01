import { CalendarX } from 'lucide-react';

export function EmptySchedule() {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border p-8 text-center">
      <CalendarX className="size-10 text-muted-foreground/60 mb-3" aria-hidden="true" />
      <h3 className="text-sm font-medium text-foreground">Нет подтверждённых записей</h3>
      <p className="mt-1 text-xs text-muted-foreground">
        В расписании пока нет записей со статусом «Подтверждено».
      </p>
    </div>
  );
}
