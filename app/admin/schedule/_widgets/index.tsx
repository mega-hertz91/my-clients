import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert';
import { getScheduleDaysAction } from '../_actions/schedule.actions';
import { ScheduleBoardWidget } from './schedule-board.widget';

export const ScheduleListWidget = async () => {
  const result = await getScheduleDaysAction({ cursorDate: null, limit: 7 });

  if (!result.success) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Ошибка при получении расписания</AlertTitle>
        <AlertDescription>{result.error}</AlertDescription>
      </Alert>
    );
  }

  return <ScheduleBoardWidget initialPage={result.data} />;
};
