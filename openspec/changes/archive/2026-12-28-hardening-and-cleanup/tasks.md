# Tasks: Hardening & Cleanup

## 1. Типы, схемы и утилиты
- [x] Удалить дублирующий `ActionResult` из `shared/types/common.type.ts`
- [x] Исправить опечатку `bookingSttausCountSchema` -> `bookingStatusCountSchema` в `shared/types/entity/booking.type.ts`
- [x] Добавить `formatMinutesToTime` в `shared/lib/utils.ts` и обновить `shared/components/booking-card.tsx`
- [x] Исправить редирект `requireUser()` на `/auth/sign-in` в `shared/lib/session.ts`

## 2. Удаление мёртвого legacy-кода и исправление импортов
- [x] Перевести импорты `app/admin/_components/template.tsx` и `app/auth/{sign-in,sign-up,recovery}/page.tsx` с `shared/components/ui/*` на `@/shared/ui`
- [x] Удалить `shared/components/ui/`, `shared/lib/db.ts`, `shared/lib/client.ts` (обновить `shared/lib/index.ts`), `shared/db/mock-data.ts`
- [x] Удалить неиспользуемые заглушки `app/api/{requests,schedule,users}/route.ts`, `app/admin/requests/_actions/request.actions.*`, `app/admin/schedule/_actions/booking.actions.*`
- [x] Исправить типизацию в `app/auth/recovery/_widgets/index.tsx` и убрать `console.log` в `app/auth/_actions/sign-in.action.ts`

## 3. БД и Server Actions (`requests`, `schedule`, `admin`)
- [x] Обновить `confirmBooking` и `rejectBooking` в `app/admin/_actions/index.ts`: проверка `getCurrentUser()`, `UUIDSchema`, фильтр `user_id_snapshot`, явные колонки, возврат `ActionResult<Booking>`, инвалидация кэша
- [x] Создать `app/admin/requests/_actions/requests.actions.ts` с кэшированными запросами счётчиков и списка заявок с фильтром `user_id_snapshot` и явными колонками
- [x] Обновить `updateScheduleBookingAction` в `app/admin/schedule/_actions/schedule.actions.ts`: транзакция `sql.begin(...)` + `FOR UPDATE`, проверка границ суток, пересечения с активными записями и отгулами

## 4. UI-компоненты, виджеты и дизайн-токены
- [x] Вынести `toast` из `app/admin/requests/_components/requests-list.tsx` в клиентский виджет `app/admin/requests/_widgets/requests-list-client.widget.tsx` и обновить `filter.widget.tsx` / `requests-list.widget.tsx`
- [x] Заменить палитровые классы Tailwind на семантические токены в `shared/components/booking-card.tsx`, `shared/ui/horizontal-line.tsx`, `app/admin/_components/admin-shell.tsx`, `app/admin/_components/template.tsx`, `app/auth/_components/PageTemplate.tsx`
- [x] Декомпозировать компоненты > 150 строк: вынести `booking-drawer.tsx`, `create-time-off-drawer.tsx`, `time-off-form-fields.tsx`, `time-range-row.tsx`

## 5. Верификация и синхронизация OpenSpec
- [x] Запустить `pnpm exec tsc --noEmit && pnpm lint` и убедиться в отсутствии ошибок и предупреждений
- [x] Перенести дельты в `openspec/specs/` и переместить change в `openspec/changes/archive/`
