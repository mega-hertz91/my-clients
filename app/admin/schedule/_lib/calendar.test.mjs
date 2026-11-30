import assert from 'node:assert/strict'
import test from 'node:test'

import { addDays, endOfSchedule, isAvailableDate, monthDays } from './calendar.ts'

test('ограничивает период последним днём короткого месяца', () => {
  assert.equal(endOfSchedule('2025-01-31'), '2025-02-28')
  assert.equal(endOfSchedule('2024-01-31'), '2024-02-29')
  assert.equal(endOfSchedule('2025-12-30'), '2026-01-30')
})

test('строит календарь с понедельника и учитывает високосный год', () => {
  const days = monthDays('2024-02')
  assert.deepEqual(days.slice(0, 5), [null, null, null, '2024-02-01', '2024-02-02'])
  assert.equal(days.at(-1), '2024-02-29')
  assert.equal(addDays('2024-02-28', 1), '2024-02-29')
  assert.equal(addDays('2024-02-29', 1), '2024-03-01')
})

test('принимает только существующие даты в доступном периоде', () => {
  assert.equal(isAvailableDate('2024-02-29', '2024-01-31'), true)
  assert.equal(isAvailableDate('2024-01-31', '2024-01-31'), true)
  assert.equal(isAvailableDate('2024-02-30', '2024-01-31'), false)
  assert.equal(isAvailableDate('2025-02-30', '2025-02-28'), false)
  assert.equal(isAvailableDate('2024-01-30', '2024-01-31'), false)
  assert.equal(isAvailableDate('2024-03-01', '2024-01-31'), false)
  assert.equal(isAvailableDate('2024-2-01', '2024-01-31'), false)
  assert.equal(isAvailableDate('', '2024-01-31'), false)
})
