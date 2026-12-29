'use client';

import { useSearchParams } from 'next/navigation';
import {
  bookingStatusSchema,
  type BookingStatus,
  type BookingStatusCount,
} from '@/shared/types';
import { HeaderTabs } from '../../_components';

interface RequestStatusFilterProps {
  items: BookingStatusCount;
}

const STATUS_LABELS: Record<BookingStatus, string> = {
  pending: 'Ожидают',
  confirmed: 'Подтверждены',
  completed: 'Завершены',
  cancelled: 'Отменённые',
  no_show: 'Неявка',
};

export const BookingStatusFilter = ({ items }: RequestStatusFilterProps) => {
  const searchParams = useSearchParams();
  const parsed = bookingStatusSchema.safeParse(searchParams.get('status'));
  const currentStatus: BookingStatus = parsed.success ? parsed.data : 'pending';

  return (
    <HeaderTabs
      ariaLabel="Фильтр заявок по статусу"
      items={items.map((item) => ({
        key: item.status,
        href: `?status=${item.status}`,
        label: STATUS_LABELS[item.status],
        badge: item.count,
        isActive: currentStatus === item.status,
        scroll: false,
      }))}
    />
  );
};
