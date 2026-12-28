'use client';

import { useCallback, useState } from 'react';
import { toast } from 'sonner';
import type { ActionFormState } from '@/shared/types';
import { rejectBooking } from '../../_actions';
import {
  getScheduleDaysAction,
  updateScheduleBookingAction,
} from '../_actions/schedule.actions';
import {
  BookingDrawer,
  ScheduleList,
  type BookingDrawerMode,
} from '../_components';
import {
  removeBookingFromGroups,
  upsertBookingInGroups,
  type EditBookingVisibleInput,
  type ScheduleBooking,
  type ScheduleDayGroup,
  type SchedulePageData,
} from '../_types/schedule.types';

interface ScheduleBoardWidgetProps {
  initialPage: SchedulePageData;
}

export function ScheduleBoardWidget({ initialPage }: ScheduleBoardWidgetProps) {
  const [groups, setGroups] = useState<ScheduleDayGroup[]>(initialPage.groups);
  const [nextCursor, setNextCursor] = useState<string | null>(initialPage.nextCursor);
  const [hasMore, setHasMore] = useState<boolean>(initialPage.hasMore);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [drawerMode, setDrawerMode] = useState<BookingDrawerMode>(null);
  const [selectedBooking, setSelectedBooking] = useState<ScheduleBooking | null>(null);

  const closeDrawer = () => setDrawerMode(null);

  const handleLoadMore = useCallback(async () => {
    if (!hasMore || !nextCursor || isLoadingMore) return;

    setIsLoadingMore(true);
    const result = await getScheduleDaysAction({ cursorDate: nextCursor, limit: 7 });
    setIsLoadingMore(false);

    if (!result.success) {
      toast.error(result.error);
      return;
    }

    setGroups((prev) => [...prev, ...result.data.groups]);
    setNextCursor(result.data.nextCursor);
    setHasMore(result.data.hasMore);
  }, [hasMore, nextCursor, isLoadingMore]);

  const handleCancel = async (id: string) => {
    try {
      const result = await rejectBooking(id);
      if (!result.success) {
        toast.error(result.error);
        return;
      }

      setGroups((prev) => removeBookingFromGroups(prev, id));
      if (selectedBooking?.id === id) closeDrawer();
      toast.success('Запись успешно отменена');
    } catch {
      toast.error('Произошла непредвиденная ошибка при отмене');
    }
  };

  const handleEditAction = async (
    prevState: ActionFormState<EditBookingVisibleInput>,
    formData: FormData
  ): Promise<ActionFormState<EditBookingVisibleInput>> => {
    if (!selectedBooking) {
      return { timestamp: Date.now(), success: false, message: 'Запись не выбрана' };
    }

    const result = await updateScheduleBookingAction(
      selectedBooking.id,
      prevState,
      formData
    );

    if (result.success === true) {
      if (result.booking) {
        setGroups((prev) => upsertBookingInGroups(prev, result.booking!));
        setSelectedBooking(result.booking);
      }
      toast.success(result.message ?? 'Запись обновлена');
      setDrawerMode('view');
    } else if (result.success === false && result.message) {
      toast.error(result.message);
    }

    return result;
  };

  return (
    <>
      <ScheduleList
        groups={groups}
        hasMore={hasMore}
        isLoadingMore={isLoadingMore}
        onLoadMore={handleLoadMore}
        onView={(booking) => {
          setSelectedBooking(booking);
          setDrawerMode('view');
        }}
        onEdit={(booking) => {
          setSelectedBooking(booking);
          setDrawerMode('edit');
        }}
        onCancel={handleCancel}
      />

      <BookingDrawer
        mode={drawerMode}
        booking={selectedBooking}
        onClose={closeDrawer}
        onSwitchToEdit={() => setDrawerMode('edit')}
        onCancelBooking={handleCancel}
        onSubmitEdit={handleEditAction}
      />
    </>
  );
}
