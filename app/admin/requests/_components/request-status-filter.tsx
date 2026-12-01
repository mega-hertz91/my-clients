import { Badge, Button } from '@/shared/ui';
import type { RequestFilter, RequestStats } from '../_types/request.types';

interface RequestStatusFilterProps {
  currentFilter: RequestFilter;
  stats: RequestStats;
  onFilterChange: (filter: RequestFilter) => void;
}

const FILTER_ITEMS: { key: RequestFilter; label: string }[] = [
  { key: 'all', label: 'Все' },
  { key: 'pending', label: 'Ожидают' },
  { key: 'confirmed', label: 'Подтверждены' },
  { key: 'cancelled', label: 'Отклонены' },
];

export function RequestStatusFilter({
  currentFilter,
  stats,
  onFilterChange,
}: RequestStatusFilterProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {FILTER_ITEMS.map((item) => {
        const isActive = currentFilter === item.key;
        const count = stats[item.key];

        return (
          <Button
            key={item.key}
            variant={isActive ? 'default' : 'outline'}
            size="sm"
            onClick={() => onFilterChange(item.key)}
            className="gap-2"
          >
            <span>{item.label}</span>
            <Badge
              variant={isActive ? 'secondary' : 'outline'}
              className="text-xs px-1.5 py-0 h-4 min-w-4 flex items-center justify-center"
            >
              {count}
            </Badge>
          </Button>
        );
      })}
    </div>
  );
}
