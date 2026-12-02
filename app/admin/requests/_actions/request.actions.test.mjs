import assert from 'node:assert/strict';
import test from 'node:test';

import {
  approveRequestAction,
  rejectRequestAction,
} from './request.actions.ts';
import { getRequests } from '@/shared/db/mock-data.ts';

test('getRequests возвращает записи, отсортированные по createdAt убыванию', () => {
  const requests = getRequests();
  assert.ok(requests.length > 0);

  for (let i = 1; i < requests.length; i++) {
    const prevTime = new Date(requests[i - 1].createdAt).getTime();
    const currTime = new Date(requests[i].createdAt).getTime();
    assert.ok(prevTime >= currTime, 'Заявки должны быть отсортированы по убыванию даты создания');
  }
});

test('getRequests с фильтром по статусу возвращает только заявки указанного статуса', () => {
  const pendingRequests = getRequests('pending');
  for (const req of pendingRequests) {
    assert.equal(req.status, 'pending');
  }

  const confirmedRequests = getRequests('confirmed');
  for (const req of confirmedRequests) {
    assert.equal(req.status, 'confirmed');
  }

  const cancelledRequests = getRequests('cancelled');
  for (const req of cancelledRequests) {
    assert.equal(req.status, 'cancelled');
  }
});

test('approveRequestAction валидирует UUID и меняет статус заявки на confirmed', async () => {
  const invalid = await approveRequestAction({ id: 'invalid-uuid' });
  assert.equal(invalid.success, false);
  if (!invalid.success) {
    assert.ok(invalid.fieldErrors?.id);
  }

  const pending = getRequests('pending');
  assert.ok(pending.length > 0, 'Должна быть хотя бы одна заявка со статусом pending');
  const target = pending[0];

  const approved = await approveRequestAction({ id: target.id });
  assert.equal(approved.success, true);
  if (approved.success) {
    assert.equal(approved.data.id, target.id);
    assert.equal(approved.data.status, 'confirmed');
  }
});

test('rejectRequestAction валидирует UUID и меняет статус заявки на cancelled', async () => {
  const invalid = await rejectRequestAction({ id: 'not-valid' });
  assert.equal(invalid.success, false);

  const notFound = await rejectRequestAction({
    id: '00000000-0000-4000-8000-000000000000',
    reason: 'Тест',
  });
  assert.equal(notFound.success, false);
  if (!notFound.success) {
    assert.equal(notFound.error, 'Заявка не найдена');
  }

  const allRequests = getRequests();
  const target = allRequests.find((r) => r.status !== 'cancelled') || allRequests[0];

  const rejected = await rejectRequestAction({
    id: target.id,
    reason: 'Мастер недоступен в это время',
  });
  assert.equal(rejected.success, true);
  if (rejected.success) {
    assert.equal(rejected.data.id, target.id);
    assert.equal(rejected.data.status, 'cancelled');
  }
});
