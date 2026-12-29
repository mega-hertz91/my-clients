'use client';

import { useCallback, useState, useTransition } from 'react';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmActionDialog } from '@/shared/components/confirm-action-dialog';
import { formatMinutesToTime } from '@/shared/lib/utils';
import { Button } from '@/shared/ui';
import type { ActionFormState } from '@/shared/types';
import { rejectBooking } from '../../_actions';
import { ContentWrapper, Header } from '../../_components';
import { getScheduleDaysAction, updateScheduleBookingAction } from '../_actions/schedule.actions';
import { BookingDrawer, ScheduleList, type BookingDrawerMode } from '../_components';
import {
  removeBookingFromGroups, upsertBookingInGroups,
  type EditBookingVisibleInput, type QuickBookingContext,
  type ScheduleBooking, type ScheduleDayGroup, type SchedulePageData,
} from '../_types/schedule.types';
import { QuickBookingDrawer } from './quick-booking.widget';

interface ScheduleBoardWidgetProps {
  initialPage: SchedulePageData;
  quickBookingContext: QuickBookingContext | null;
}

export function ScheduleBoardWidget({ initialPage, quickBookingContext }: ScheduleBoardWidgetProps) {
  const [groups, setGroups] = useState<ScheduleDayGroup[]>(initialPage.groups);
  const [nextCursor, setNextCursor] = useState<string | null>(initialPage.nextCursor);
  const [hasMore, setHasMore] = useState<boolean>(initialPage.hasMore);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [drawerMode, setDrawerMode] = useState<BookingDrawerMode>(null);
  const [selectedBooking, setSelectedBooking] = useState<ScheduleBooking | null>(null);
  const [confirmCancelBooking, setConfirmCancelBooking] = useState<ScheduleBooking | null>(null);
  const [isQuickOpen, setIsQuickOpen] = useState(false);
  const [isCancelling, startCancelTransition] = useTransition();

  const handleLoadMore = useCallback(async () => {
    if (!hasMore || !nextCursor || isLoadingMore) return;
    setIsLoadingMore(true);
    const result = await getScheduleDaysAction({ cursorDate: nextCursor, limit: 3 });
    setIsLoadingMore(false);
    if (!result.success) { toast.error(result.error); return; }
    setGroups((prev) => [...prev, ...result.data.groups]);
    setNextCursor(result.data.nextCursor);
    setHasMore(result.data.hasMore);
  }, [hasMore, nextCursor, isLoadingMore]);

  const handleConfirmCancel = () => {
    if (!confirmCancelBooking) return;
    const targetId = confirmCancelBooking.id;
    startCancelTransition(async () => {
      const result = await rejectBooking(targetId);
      if (!result.success) { toast.error(result.error); return; }
      setGroups((prev) => removeBookingFromGroups(prev, targetId));
      if (selectedBooking?.id === targetId) setDrawerMode(null);
      setConfirmCancelBooking(null);
      toast.success('Запись успешно отменена');
    });
  };

  const handleEditAction = async (
    prevState: ActionFormState<EditBookingVisibleInput>,
    formData: FormData
  ): Promise<ActionFormState<EditBookingVisibleInput>> => {
    if (!selectedBooking) return { timestamp: Date.now(), success: false, message: 'Запись не выбрана' };
    const result = await updateScheduleBookingAction(selectedBooking.id, prevState, formData);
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
      <Header title="Расписание">
        <Button
          type="button"
          variant="default"
          size="default"
          onClick={() => setIsQuickOpen(true)}
          className="mt-3 w-full gap-1.5"
        >
          <Plus className="size-4" />
          <span>Быстрая запись</span>
        </Button>
      </Header>

      <ContentWrapper className="flex flex-1 flex-col">
        <ScheduleList
          groups={groups}
          hasMore={hasMore}
          isLoadingMore={isLoadingMore}
          onLoadMore={handleLoadMore}
          onView={(b) => { setSelectedBooking(b); setDrawerMode('view'); }}
          onRequestCancel={setConfirmCancelBooking}
        />
      </ContentWrapper>

      <BookingDrawer
        mode={drawerMode}
        booking={selectedBooking}
        onClose={() => setDrawerMode(null)}
        onSwitchToEdit={() => setDrawerMode('edit')}
        onCancelBooking={() => { if (selectedBooking) setConfirmCancelBooking(selectedBooking); }}
        onSubmitEdit={handleEditAction}
      />

      <QuickBookingDrawer
        open={isQuickOpen}
        context={quickBookingContext}
        onOpenChange={setIsQuickOpen}
        onCreated={(booking) => setGroups((prev) => upsertBookingInGroups(prev, booking))}
      />

      <ConfirmActionDialog
        open={confirmCancelBooking !== null}
        title="Отменить запись?"
        description={
          confirmCancelBooking
            ? `${confirmCancelBooking.clientName} · ${confirmCancelBooking.bookingDate} в ${formatMinutesToTime(confirmCancelBooking.startMinutes)}. Слот снова станет свободным.`
            : ''
        }
        confirmLabel="Отменить запись"
        isPending={isCancelling}
        onOpenChange={(open) => { if (!open) setConfirmCancelBooking(null); }}
        onConfirm={handleConfirmCancel}
      />
    </>
  );
}
