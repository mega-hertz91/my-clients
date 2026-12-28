# Tasks: Public Booking Route (`/booking/[slug]`)

## 1. Общие утилиты, типы и Zod-схемы
- [x] Вынести `DEFAULT_WEEK_SCHEDULE` и `normalizeWeeklySchedule` в `shared/lib/schedule.ts` и подключить реэкспорт в `app/admin/working-hours/_types/working-hours.types.ts`
- [x] Создать `app/booking/[slug]/_types/public-booking.types.ts` (Zod-схемы и типы `PublicMasterProfile`, `PublicLocation`, `PublicService`, `GetAvailableSlotsInput`, `AvailableSlotsResult`, `CreatePublicBookingInput`, `PublicBookingConfirmation`) и barrel `app/booking/[slug]/_types/index.ts`
- [x] Реализовать чистую логику дат/часовых поясов и генерации свободных слотов в `app/booking/[slug]/_types/slots.ts` (`getBookingDateWindow`, `buildDateOptions`, `computeAvailableSlots`, `formatBookingSummary`)

## 2. БД и Server Actions
- [x] Создать `app/booking/[slug]/_actions/public-booking.actions.ts` (`'use server'`):
  - `getPublicMasterDataAction(slug)` — загрузка публичных данных мастера, локаций, услуг и отгулов на 30 дней без чувствительных полей
  - `getAvailableSlotsAction(input)` — валидация входа, проверка 30-дневного горизонта, расчёт свободных слотов
  - `createPublicBookingAction(input)` — валидация Zod, транзакция `sql.begin(...)` с `FOR UPDATE` на `users` и `bookings`, пересчёт цен/длительностей по БД, вставка `bookings` со статусом `pending`, `updateTag('requests-list')`
- [x] Создать barrel `app/booking/[slug]/_actions/index.ts`

## 3. Чистые UI-компоненты (`app/booking/[slug]/_components/`)
- [x] Создать `master-header.tsx` — карточка мастера (аватар/инициалы, имя, описание, кликабельный телефон)
- [x] Создать `location-card.tsx` — карточка адреса, описания и часового пояса (с переключением, если локаций > 1)
- [x] Создать `service-selector.tsx` — мультивыбор услуг с итоговой длительностью и стоимостью
- [x] Создать `date-time-picker.tsx` — выбор даты (30 дней, недоступные дни отключены) и сетка слотов времени с `Skeleton`
- [x] Создать `client-details-form.tsx` — форма контактов клиента с `FieldError` и кнопкой отправки
- [x] Создать `booking-confirmation.tsx` — экран подтверждения заявки (`bookingCode`, статус «Ожидает подтверждения», сводка, кнопка новой записи)
- [x] Создать barrel `app/booking/[slug]/_components/index.ts`

## 4. Виджеты и страница
- [x] Создать `app/booking/[slug]/_widgets/booking-flow.widget.tsx` (`'use client'`) — управление выбором локации/услуг/даты/слота, загрузка слотов, отправка записи, обработка `toast` через `sonner` и автообновление слотов при конфликте
- [x] Создать barrel `app/booking/[slug]/_widgets/index.ts`
- [x] Создать `app/booking/[slug]/page.tsx` — Server Component с `generateMetadata`, `notFound()` для несуществующего/неактивного мастера, состоянием недоступности при отсутствии услуг/локаций и `Suspense`

## 4.5. Управление локациями в `/admin/profile`
- [x] Обновить `shared/types/entity/location.type.ts`: `locationSchema` (`userId`), `createLocationSchema`, `updateLocationSchema`, `deleteLocationSchema`, `LOCATION_TIMEZONES`
- [x] Создать `app/admin/profile/_actions/location.actions.ts` (`getLocationsAction`, `createLocationAction`, `updateLocationAction`, `deleteLocationAction`) и реэкспортировать из `_actions/index.ts`
- [x] Создать `_components/location-list.tsx` (с `DropdownMenu` без крупных кнопок), `_components/location-drawer.tsx` и `_widgets/profile-locations.widget.tsx`
- [x] Подключить `ProfileLocationsWidget` на `app/admin/profile/page.tsx` и добавить ссылку на `/booking/[slug]` в `ProfileSummary`

## 5. Верификация и синхронизация OpenSpec
- [x] Проверить, что все компоненты ≤ 150 строк и не нарушают правила `AGENTS.md` (семантические токены, FDA, отсутствие `any` / `SELECT *`)
- [x] Запустить `pnpm exec next typegen && pnpm exec tsc --noEmit && pnpm lint`
- [x] Перенести дельта-спеки в `openspec/specs/public-booking/spec.md` и `openspec/specs/profile/spec.md` и заархивировать change в `openspec/changes/archive/`
