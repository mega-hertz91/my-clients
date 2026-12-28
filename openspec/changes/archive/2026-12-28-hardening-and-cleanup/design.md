# Design: Hardening & Cleanup

## 1. Изменения схемы БД
Не требуются. Все запросы работают с текущей схемой `shared/db/schema.sql`.

## 2. Домен `auth`
- `shared/lib/session.ts`: `requireUser()` перенаправляет неавторизованных пользователей на `/auth/sign-in`.
- `app/auth/recovery/_widgets/index.tsx`: строгая типизация `ActionFormState<ResetPasswordInput>` без `as`.
- `app/auth/_actions/sign-in.action.ts`: удаление `console.log`.
- `app/auth/{sign-in,sign-up,recovery}/page.tsx`: переключение импортов `Button` и `HorizontalLineWithText` на `@/shared/ui`.
- `app/auth/_components/PageTemplate.tsx`: замена `bg-white` на `bg-card`, исправление опечатки `rouned-xl` -> `rounded-xl`.

## 3. Домен `requests` и общие мутации бронирований
- **Контракт `confirmBooking` / `rejectBooking` (`app/admin/_actions/index.ts`):**
  - Валидация `id` через `UUIDSchema.safeParse()`.
  - Проверка сессии через `getCurrentUser()`.
  - SQL-запрос с явным списком колонок (без `RETURNING *`) и фильтром `WHERE id = ${id} AND user_id_snapshot = ${user.id}`.
  - Валидация возвращаемой строки через `bookingSchema.safeParse()`.
  - Инвалидация кэша: `updateTag('requests-list')` и `revalidatePath('/admin/schedule')`.
  - Возврат строгого `ActionResult<Booking>`.
- **Перенос SQL из виджетов в `_actions/` (`app/admin/requests/_actions/requests.actions.ts`):**
  - `getRequestStatusCountsAction()`: читает `getCurrentUser()`, делегирует в кэшированный хелпер (`'use cache'`, `cacheTag('requests-list')`) запрос `SELECT status, COUNT(*) AS count FROM bookings WHERE user_id_snapshot = ${userId} AND status IN ('pending', 'cancelled') GROUP BY status ORDER BY status DESC`, валидирует через `bookingStatusCountSchema`, возвращает `ActionResult<BookingStatusCount>`.
  - `getRequestsByStatusAction(rawStatus)`: читает `getCurrentUser()`, валидирует `rawStatus` через `bookingStatusSchema.safeParse()` (фолбэк `'pending'`), делегирует в кэшированный хелпер (`'use cache'`, `cacheTag('requests-list')`) запрос с явным перечнем колонок `bookings` (без `SELECT *`), валидирует через `bookingListSchema`, возвращает `ActionResult<Booking[]>`.
- **Граница FDA для `toast`:**
  - `app/admin/requests/_widgets/requests-list-client.widget.tsx` (`'use client'`): вызывает `confirmBooking`/`rejectBooking`, обрабатывает `ActionResult<Booking>` и показывает `toast.success`/`toast.error`.
  - `app/admin/requests/_components/requests-list.tsx`: чистый UI-компонент без импорта `sonner`, получает `onApprove` и `onReject` через пропсы.

## 4. Домен `schedule` — транзакционность `FOR UPDATE`
- `app/admin/schedule/_actions/schedule.actions.ts` (`updateScheduleBookingAction`):
  - Валидация `bookingId` через `UUIDSchema.safeParse()`.
  - Транзакция `sql.begin(async (tx) => { ... })`:
    1. Блокировка редактируемой записи: `SELECT id, total_duration_minutes FROM bookings WHERE id = ${bookingId} AND user_id_snapshot = ${user.id} FOR UPDATE`.
    2. Проверка `endMinutes = startMinutes + totalDurationMinutes <= 1440`.
    3. Блокировка активных записей мастера на целевую дату (`status NOT IN ('cancelled', 'no_show') AND id <> ${bookingId} FOR UPDATE`) и проверка отсутствия временного пересечения (`start_minutes < newEnd && end_minutes > newStart`).
    4. Проверка `time_offs` мастера, покрывающих целевую дату (`start_date <= bookingDate AND end_date >= bookingDate`): конфликт при `is_full_day = TRUE` либо пересечении интервалов.
    5. `UPDATE bookings ... RETURNING <explicit columns>` + `bookingSchema`/`scheduleBookingSchema` валидация + `revalidatePath('/admin/schedule')`.
- `app/admin/schedule/_widgets/schedule-board.widget.tsx`: обработка `ActionResult<Booking>` из `rejectBooking` и вынос UI `Drawer` в `app/admin/schedule/_components/booking-drawer.tsx`.

## 5. Уборка legacy, токены и декомпозиция
- Перенос `formatMinutesToTime` в `shared/lib/utils.ts`; удаление `shared/db/mock-data.ts`, `shared/lib/db.ts`, `shared/lib/client.ts`, `shared/components/ui/`, `app/api/{requests,schedule,users}/route.ts`, `app/admin/requests/_actions/request.actions.*`, `app/admin/schedule/_actions/booking.actions.*`.
- Удаление дубля `ActionResult` в `shared/types/common.type.ts`, переименование `bookingSttausCountSchema` -> `bookingStatusCountSchema`.
- Замена палитровых цветов на семантические токены (`bg-background/80`, `bg-card`, `bg-primary/10 text-primary`, `bg-secondary text-secondary-foreground`, `border-border`, `text-muted-foreground`).
- Декомпозиция:
  - `app/admin/schedule/_components/booking-drawer.tsx`
  - `app/admin/working-hours/_components/create-time-off-drawer.tsx`
  - `app/admin/working-hours/_components/time-range-row.tsx`
