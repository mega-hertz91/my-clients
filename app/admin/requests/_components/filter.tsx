import type { Booking } from '@/shared/types';
import { Badge, Button } from '@/shared/ui';
import Link from 'next/link';

interface RequestStatusFilterProps {
  items: { status: Booking['status']; count: number }[];
  currentStatus: Booking['status'];
}

export const BookingStatusFilter = ({
  currentStatus,
  items,
}: RequestStatusFilterProps) => {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {items.map((item) => {
        const isActive = currentStatus === item.status;

        return (
          <Button
            key={item.status}
            variant={isActive ? 'default' : 'outline'}
            size="sm"
            className="gap-2"
          >
            <Link href={`?status=${item.status}`} className='flex justify-between gap-x-2 items-center w-full h-full'>
              {item.status}
              <Badge
                variant={isActive ? 'secondary' : 'outline'}
                className="text-xs px-1.5 py-0 h-4 min-w-4 flex items-center justify-center"
              >
               {item.count}
              </Badge>
            </Link>
          </Button>
        );
      })}
    </div>
  );
}
