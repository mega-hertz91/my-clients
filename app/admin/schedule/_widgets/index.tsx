import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert';
import { ContentWrapper, Header } from '../../_components';
import { getQuickBookingContextAction } from '../_actions/quick-booking.actions';
import { getScheduleDaysAction } from '../_actions/schedule.actions';
import { ScheduleBoardWidget } from './schedule-board.widget';

export const ScheduleListWidget = async () => {
  const [scheduleRes, quickCtxRes] = await Promise.all([
    getScheduleDaysAction({ cursorDate: null, limit: 3 }),
    getQuickBookingContextAction(),
  ]);

  if (!scheduleRes.success) {
    return (
      <>
        <Header title="Расписание" />
        <ContentWrapper className="flex flex-1 flex-col">
          <Alert variant="destructive">
            <AlertTitle>Ошибка при получении расписания</AlertTitle>
            <AlertDescription>{scheduleRes.error}</AlertDescription>
          </Alert>
        </ContentWrapper>
      </>
    );
  }

  return (
    <ScheduleBoardWidget
      initialPage={scheduleRes.data}
      quickBookingContext={quickCtxRes.success ? quickCtxRes.data : null}
    />
  );
};
