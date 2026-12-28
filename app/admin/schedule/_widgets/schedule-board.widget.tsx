'use client';

import { useCallback, useState } from 'react';
import { toast } from 'sonner';
import { Form } from '@/shared/components/form';
import type { ActionFormState } from '@/shared/types';
import {
  Button,
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from '@/shared/ui';
import { rejectBooking } from '../../_actions';
import {
  getScheduleDaysAction,
  updateScheduleBookingAction,
} from '../_actions/schedule.actions';
import { BookingQuickView, ScheduleList } from '../_components';
import {
  editBookingFormConfig,
  formatMinutesToHHMM,
  type EditBookingVisibleInput,
  type ScheduleBooking,
  type ScheduleDayGroup,
  type SchedulePageData,
} from '../_types/schedule.types';

interface ScheduleBoardWidgetProps {
  initialPage: SchedulePageData;
}

type DrawerMode = 'view' | 'edit' | null;

function upsertBookingInGroups(
  groups: ScheduleDayGroup[],
  updated: ScheduleBooking
): ScheduleDayGroup[] {
  const withoutOld = groups
    .map((group) => {
      const bookings = group.bookings.filter((b) => b.id !== updated.id);
      return { ...group, bookings, totalCount: bookings.length };
    })
    .filter((group) => group.bookings.length > 0);

  const existingIndex = withoutOld.findIndex((g) => g.date === updated.bookingDate);
  if (existingIndex === -1) {
    return withoutOld;
  }

  return withoutOld.map((group, idx) => {
    if (idx !== existingIndex) return group;
    const bookings = [...group.bookings, updated].sort(
      (a, b) => a.startMinutes - b.startMinutes
    );
    return { ...group, bookings, totalCount: bookings.length };
  });
}

export function ScheduleBoardWidget({ initialPage }: ScheduleBoardWidgetProps) {
  const [groups, setGroups] = useState<ScheduleDayGroup[]>(initialPage.groups);
  const [nextCursor, setNextCursor] = useState<string | null>(initialPage.nextCursor);
  const [hasMore, setHasMore] = useState<boolean>(initialPage.hasMore);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const [drawerMode, setDrawerMode] = useState<DrawerMode>(null);
  const [selectedBooking, setSelectedBooking] = useState<ScheduleBooking | null>(null);

  const closeDrawer = () => {
    setDrawerMode(null);
  };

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
      const booking = await rejectBooking(id);
      if (!booking) {
        toast.error('Ошибка при отмене записи');
        return;
      }

      setGroups((prev) =>
        prev
          .map((group) => {
            const bookings = group.bookings.filter((b) => b.id !== id);
            return { ...group, bookings, totalCount: bookings.length };
          })
          .filter((group) => group.bookings.length > 0)
      );
      if (selectedBooking?.id === id) closeDrawer();
      toast.success('Запись успешно отменена');
    } catch {
      toast.error('Произошла непредвиденная ошибка при отмене');
    }
  };

  const handleView = (booking: ScheduleBooking) => {
    setSelectedBooking(booking);
    setDrawerMode('view');
  };

  const handleEdit = (booking: ScheduleBooking) => {
    setSelectedBooking(booking);
    setDrawerMode('edit');
  };

  const handleEditAction = async (
    prevState: ActionFormState<EditBookingVisibleInput>,
    formData: FormData
  ): Promise<ActionFormState<EditBookingVisibleInput>> => {
    if (!selectedBooking) {
      return {
        timestamp: Date.now(),
        success: false,
        message: 'Запись не выбрана',
      };
    }

    const result = await updateScheduleBookingAction(
      selectedBooking.id,
      prevState,
      formData
    );

    if (result.success === true) {
      const updatedBooking = result.booking;
      if (updatedBooking) {
        setGroups((prev) => upsertBookingInGroups(prev, updatedBooking));
        setSelectedBooking(updatedBooking);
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
        onView={handleView}
        onEdit={handleEdit}
        onCancel={handleCancel}
      />

      <Drawer
        open={drawerMode !== null && selectedBooking !== null}
        onOpenChange={(open) => {
          if (!open) closeDrawer();
        }}
      >
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>
              {drawerMode === 'edit' ? 'Редактирование записи' : 'Детали записи'}
            </DrawerTitle>
            {selectedBooking && (
              <DrawerDescription>
                {selectedBooking.clientName} · {selectedBooking.bookingCode}
              </DrawerDescription>
            )}
          </DrawerHeader>

          <DrawerBody>
            {selectedBooking && drawerMode === 'view' && (
              <BookingQuickView booking={selectedBooking} />
            )}

            {selectedBooking && drawerMode === 'edit' && (
              <Form
                key={selectedBooking.id}
                schema={editBookingFormConfig}
                defaultValues={{
                  bookingDate: selectedBooking.bookingDate,
                  startTime: formatMinutesToHHMM(selectedBooking.startMinutes),
                  clientName: selectedBooking.clientName,
                  clientPhone: selectedBooking.clientPhone,
                  clientComment: selectedBooking.clientComment ?? '',
                }}
                action={handleEditAction}
              />
            )}
          </DrawerBody>

          {selectedBooking && drawerMode === 'view' && (
            <DrawerFooter className="flex justify-between gap-2 pb-10">
              <Button
                type="button"
                variant="outline"
                className="text-destructive hover:text-destructive w-6/12"
                onClick={() => handleCancel(selectedBooking.id)}
              >
                Отменить запись
              </Button>
              <Button
                type="button"
                variant="default"
                onClick={() => setDrawerMode('edit')}
                className="w-6/12"
              >
                Редактировать
              </Button>
            </DrawerFooter>
          )}
        </DrawerContent>
      </Drawer>
    </>
  );
}
