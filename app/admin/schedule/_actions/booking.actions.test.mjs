import assert from 'node:assert/strict';
import test from 'node:test';

import {
  createBookingAction,
  updateBookingAction,
  cancelBookingAction,
} from './booking.actions.ts';
import { getConfirmedBookings, formatMinutesToTime } from '@/shared/db/mock-data.ts';

test('formatMinutesToTime корректно форматирует минуты', () => {
  assert.equal(formatMinutesToTime(540), '09:00');
  assert.equal(formatMinutesToTime(630), '10:30');
  assert.equal(formatMinutesToTime(1439), '23:59');
  assert.equal(formatMinutesToTime(0), '00:00');
});

test('getConfirmedBookings возвращает только подтвержденные записи с сортировкой', () => {
  const confirmed = getConfirmedBookings();
  assert.ok(confirmed.length > 0);
  for (const booking of confirmed) {
    assert.equal(booking.status, 'confirmed');
  }
  for (let i = 1; i < confirmed.length; i++) {
    const prev = confirmed[i - 1];
    const curr = confirmed[i];
    const dateComp = prev.bookingDate.localeCompare(curr.bookingDate);
    assert.ok(dateComp < 0 || (dateComp === 0 && prev.startMinutes <= curr.startMinutes));
  }
});

test('createBookingAction валидирует данные и создает запись со статусом confirmed', async () => {
  const invalid = await createBookingAction({
    clientName: 'А', // меньше 2 символов
    clientPhone: '123',
    bookingDate: 'invalid-date',
    startMinutes: -1,
  });
  assert.equal(invalid.success, false);

  const valid = await createBookingAction({
    clientName: 'Тестовый Клиент',
    clientPhone: '+7 (999) 000-11-22',
    clientComment: 'Пожелание к стрижке',
    bookingDate: '2026-12-05',
    startMinutes: 600,
    serviceTitle: 'Мужская стрижка',
    durationMinutes: 60,
    price: 2500,
  });
  assert.equal(valid.success, true);
  if (valid.success) {
    assert.equal(valid.data.clientName, 'Тестовый Клиент');
    assert.equal(valid.data.status, 'confirmed');
    assert.equal(valid.data.startMinutes, 600);
    assert.equal(valid.data.endMinutes, 660);
  }
});

test('updateBookingAction обновляет запись или возвращает ошибку валидации', async () => {
  const invalid = await updateBookingAction({ id: 'not-a-uuid' });
  assert.equal(invalid.success, false);

  const notFound = await updateBookingAction({
    id: '00000000-0000-4000-8000-000000000000',
    clientName: 'Обновленное имя',
  });
  assert.equal(notFound.success, false);

  const confirmed = getConfirmedBookings();
  const target = confirmed[0];
  const updated = await updateBookingAction({
    id: target.id,
    clientName: 'Новое имя клиента',
  });
  assert.equal(updated.success, true);
  if (updated.success) {
    assert.equal(updated.data.clientName, 'Новое имя клиента');
  }
});

test('cancelBookingAction отменяет бронирование со сменой статуса на cancelled', async () => {
  const confirmed = getConfirmedBookings();
  const target = confirmed[0];
  const cancelled = await cancelBookingAction({ id: target.id, reason: 'Клиент заболел' });
  assert.equal(cancelled.success, true);
  if (cancelled.success) {
    assert.equal(cancelled.data.id, target.id);
    assert.equal(cancelled.data.status, 'cancelled');
  }

  // Запись со статусом cancelled больше не должна входить в confirmed
  const newConfirmed = getConfirmedBookings();
  assert.ok(!newConfirmed.some((b) => b.id === target.id));
});
