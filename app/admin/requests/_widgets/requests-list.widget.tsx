import { requireUser } from '@/shared/lib/session';
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert';
import { getRequestsByStatusAction } from '../_actions/requests.actions';
import { RequestsListClientWidget } from './requests-list-client.widget';

export const RequestsListWidget = async ({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | null>>;
}) => {
  await requireUser();
  const query = await searchParams;
  const result = await getRequestsByStatusAction(query.status);

  if (!result.success) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Ошибка при получении данных</AlertTitle>
        <AlertDescription>{result.error}</AlertDescription>
      </Alert>
    );
  }

  return <RequestsListClientWidget items={result.data} />;
};
