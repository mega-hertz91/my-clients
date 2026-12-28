# Design: Public Booking Route (`/booking/[slug]`)

## 1. База данных и индексы
Изменения DDL (`shared/db/schema.sql`) не требуются. Запросы опираются на существующие таблицы и индексы:
- `users` (`idx_users_slug WHERE is_active = TRUE`)
- `locations` (`idx_locations_user_id WHERE is_active = TRUE`)
- `services` (`idx_services_user_id WHERE is_active = TRUE`)
- `time_offs` (`idx_time_offs_user_dates`)
- `bookings` (`idx_bookings_master_date_active WHERE status NOT IN ('cancelled', 'no_show')`, `idx_bookings_booking_code`)

Доступ к `/booking/[slug]` не попадает под `proxy.ts` (`matcher: ['/admin/:path*']`), поэтому маршрут полностью публичен.

## 2. Общий код, выносимый в `shared/` (правило 2+ маршрутов)
Поскольку нормализация JSONB-графика `users.schedule` используется как в `/admin/working-hours`, так и в `/booking/[slug]`, переносим:
- `DEFAULT_WEEK_SCHEDULE` и `normalizeWeeklySchedule` → `shared/lib/schedule.ts` (реэкспорт в `app/admin/working-hours/_types/working-hours.types.ts` для обратной совместимости).

## 3. Структура маршрута по FDA (`app/booking/[slug]/`)
```text
app/booking/[slug]/
├── page.tsx                                # Server Component: загрузка мастера, локаций, услуг; 404 через notFound()
├── _types/
│   ├── index.ts
│   ├── public-booking.types.ts             # Zod-схемы и контракты публичного бронирования
│   └── slots.ts                            # Чистые функции расчёта 30-дневного окна и свободных слотов
├── _actions/
│   ├── index.ts
│   └── public-booking.actions.ts           # getPublicMasterDataAction, getAvailableSlotsAction, createPublicBookingAction
├── _widgets/
│   ├── index.ts
│   └── booking-flow.widget.tsx             # 'use client': оркестрация шагов, вызов Server Actions, sonner toast
└── _components/
    ├── index.ts
    ├── master-header.tsx                   # Карточка мастера (аватар/инициалы, имя, bio, телефон)
    ├── location-card.tsx                   # Отображение локации + выбор при >1 активной локации
    ├── service-selector.tsx                # Мультивыбор услуг с суммарной ценой и длительностью
    ├── date-time-picker.tsx                # Выбор даты (30 дней) + сетка свободных слотов + Skeleton
    ├── client-details-form.tsx             # Контакты клиента (имя, телефон, email, комментарий) + кнопка записи
    └── booking-confirmation.tsx            # Экран подтверждения с bookingCode и кнопкой новой записи
```
Каждый файл в `_components/` и `_widgets/` проектируется компактным (≤ 150 строк), использует только компоненты `@/shared/ui`, иконки `lucide-react` и семантические токены `shadcn/ui`.

## 4. Контракты типов и Zod-схем (`_types/public-booking.types.ts`)
- **`publicMasterSchema` / `PublicMasterProfile`**: `{ id, slug, fullName, phone, avatarUrl, bio, slotStepMinutes, bufferMinutes, schedule }`. Чувствительные поля (`passwordHash`, `email`, `username`) не выбираются из БД.
- **`publicLocationSchema` / `PublicLocation`**: `{ id, title, address, description, timezone }`.
- **`publicServiceSchema` / `PublicService`**: `{ id, title, description, price, durationMinutes, sortOrder }`.
- **`getAvailableSlotsInputSchema`**: `{ masterSlug: string, locationId: UUID, serviceIds: UUID[] (min 1, unique), bookingDate: ISODateString }`.
- **`AvailableSlotsResult`**: `{ bookingDate: string, timezone: string, slots: number[], totalDurationMinutes: number, totalPrice: number }`.
- **`createPublicBookingSchema`**:
  - `masterSlug`: `z.string().trim().min(2).max(50)`
  - `locationId`: `UUIDSchema`
  - `serviceIds`: `z.array(UUIDSchema).min(1, 'Выберите хотя бы одну услугу').refine(unique)`
  - `bookingDate`: `isoDateSchema`
  - `startMinutes`: `minutesSchema`
  - `clientName`: `z.string().trim().min(2, 'Укажите ваше имя').max(100)`
  - `clientPhone`: `z.string().trim().min(6, 'Укажите корректный телефон').max(25)`
  - `clientEmail`: опциональный nullable email (пустая строка → `null`, макс 255)
  - `clientComment`: опциональная nullable строка (пустая строка → `null`, макс 500)
- **`PublicBookingConfirmation`**: `{ bookingCode, status: 'pending', bookingDate, startMinutes, endMinutes, totalDurationMinutes, totalPrice, masterName, locationTitle, locationAddress, locationTimezone, services: BookedServiceSnapshot[] }`.
- Все Server Actions возвращают строго типизированный `ActionResult<T>` из `@/shared/types`.

## 5. Часовые пояса и алгоритм расчёта слотов (`_types/slots.ts`)
Используем `date-fns` + `date-fns-tz` (`toZonedTime`, `format`, `addDays`, `parseISO`, `getISODay`):
1. Определяем текущую дату и время в часовом поясе выбранной локации:
   - `zonedNow = toZonedTime(new Date(), location.timezone)`
   - `todayIso = format(zonedNow, 'yyyy-MM-dd')`
   - `maxDateIso = format(addDays(zonedNow, 30), 'yyyy-MM-dd')`
   - `nowMinutes = zonedNow.getHours() * 60 + zonedNow.getMinutes()`
2. Проверяем горизонт: `bookingDate >= todayIso && bookingDate <= maxDateIso`.
3. Определяем день недели ISO (`1..7`) для `parseISO(bookingDate)` и берём конфигурацию дня из `normalizeWeeklySchedule(master.schedule)`. Если `!day.isWorking` → `[]`.
4. Если среди `time_offs`, покрывающих `bookingDate`, есть запись с `isFullDay === true` → `[]`.
5. Перебираем кандидаты `t` от `day.startMinutes` до `day.endMinutes - totalDurationMinutes` с шагом `master.slotStepMinutes`:
   - `slotEnd = t + totalDurationMinutes` (и `slotEnd <= 1440`)
   - Если `bookingDate === todayIso`, требуем `t > nowMinutes` (никаких слотов в прошлом).
   - Отбрасываем при пересечении с перерывом: `breakStart !== null && breakEnd !== null && t < breakEnd && slotEnd > breakStart`.
   - Отбрасываем при пересечении с частичными `time_offs`: `t < off.endMinutes && slotEnd > off.startMinutes`.
   - Отбрасываем при пересечении с активными записями с учётом `bufferMinutes`: `t < booking.endMinutes + bufferMinutes && slotEnd + bufferMinutes > booking.startMinutes`.

Для удобства UI при первой загрузке страницы также вычисляем список 30 дат `[todayIso .. maxDateIso]` с флагом `isDisabled` (выходной день по `schedule` или `isFullDay` в `time_offs`), чтобы сразу подсветить недоступные дни в ленте дат.

## 6. Транзакция создания бронирования (`createPublicBookingAction`)
Выполняется целиком внутри `sql.begin(async (tx) => { ... })`:
1. **Сериализация конкурентных записей мастера:**
   `SELECT id, full_name, schedule, slot_step_minutes, buffer_minutes FROM users WHERE slug = ${masterSlug} AND is_active = TRUE FOR UPDATE`
   Блокировка строки мастера гарантирует защиту от *phantom inserts* (когда на дату ещё нет записей и два клиента одновременно бронируют один и тот же первый слот).
2. **Проверка локации:**
   `SELECT id, title, address, timezone FROM locations WHERE id = ${locationId} AND user_id = ${master.id} AND is_active = TRUE LIMIT 1`.
3. **Проверка и расчёт услуг из БД (не доверяем ценам/длительностям клиента):**
   `SELECT id, title, price, duration_minutes FROM services WHERE user_id = ${master.id} AND is_active = TRUE AND id IN ${tx(serviceIds)} ORDER BY sort_order ASC, created_at ASC`.
   Если `services.length !== serviceIds.length` — отказ («Одна или несколько выбранных услуг недоступны»).
   Суммируем `totalDurationMinutes`, `totalPrice` и собираем `servicesSnapshot`.
4. **Проверка горизонта (30 дней) и прошлого времени** в `location.timezone`.
5. **Блокировка активных записей дня и проверка доступности:**
   - `SELECT id, start_minutes, end_minutes FROM bookings WHERE user_id_snapshot = ${master.id} AND booking_date = ${bookingDate} AND status NOT IN ('cancelled', 'no_show') FOR UPDATE`
   - `SELECT id, is_full_day, start_minutes, end_minutes FROM time_offs WHERE user_id = ${master.id} AND start_date <= ${bookingDate} AND end_date >= ${bookingDate}`
   - Проверяем тем же `computeAvailableSlots(...)`, что `startMinutes` входит в допустимые слоты. Если нет — возвращаем `{ status: 'slot_unavailable' }`.
6. **Генерация уникального `booking_code`:**
   `BK-${randomBytes(4).toString('hex').toUpperCase().slice(0, 6)}` (с до 3 повторами при редкой коллизии `23505` по `booking_code`).
7. **Вставка `bookings`:**
   `INSERT INTO bookings (...) VALUES (..., 'pending', ...) RETURNING <явные колонки>`.
8. **После коммита транзакции:**
   - `updateTag('requests-list')` — заявка немедленно появляется в `/admin/requests` и обновляет счётчик «Ожидают».
   - Возврат `{ success: true, data: PublicBookingConfirmation }`.

## 7. Поведение UI и обработка ошибок
- В `BookingFlowWidget` одна акцентная кнопка (`variant="default"`) — «Записаться» (или «Записаться снова» на экране подтверждения).
- Выбор услуг, даты и слотов использует семантические токены (`bg-card`, `bg-muted`, `bg-primary`, `text-primary-foreground`, `border-border`).
- При получении `{ success: false, error }` на отправке записи (например, слот только что заняли): вызывается `toast.error(result.error)`, сбрасывается выбранный слот и автоматически перезапрашивается `getAvailableSlotsAction` на текущую дату.

## 8. Управление локациями в `/admin/profile`
- **Схемы в `shared/types/entity/location.type.ts`:** выравниваем поле `userId` (в соответствии с `locations.user_id` и `postgres.camel`), добавляем `locationSchema`, `createLocationSchema`, `updateLocationSchema`, `deleteLocationSchema`, а также список распространённых IANA-часовых поясов (`LOCATION_TIMEZONES`).
- **Server Actions (`app/admin/profile/_actions/location.actions.ts`):**
  - `getLocationsAction()` — явный `SELECT` колонок `locations WHERE user_id = ${user.id} ORDER BY created_at ASC`.
  - `createLocationAction(input)` — валидация `createLocationSchema`, `INSERT INTO locations ... RETURNING ...`, `revalidatePath('/admin/profile')`.
  - `updateLocationAction(input)` — валидация `updateLocationSchema`, `UPDATE locations ... WHERE id = ${id} AND user_id = ${user.id} RETURNING ...`, `revalidatePath('/admin/profile')`.
  - `deleteLocationAction(input)` — валидация `deleteLocationSchema`, `DELETE FROM locations WHERE id = ${id} AND user_id = ${user.id} RETURNING id`, `revalidatePath('/admin/profile')`.
- **UI по FDA (`app/admin/profile/`):**
  - `_components/location-list.tsx` — карточки локаций с `Badge` статуса и компактным `DropdownMenu` (`MoreHorizontal`: «Редактировать», «Скрыть»/«Активировать», «Удалить» с `text-destructive`).
  - `_components/location-drawer.tsx` — `Drawer` создания/редактирования локации с `Select` для `timezone` и `Switch` для `isActive`.
  - `_widgets/profile-locations.widget.tsx` — управление состоянием локаций, вызов actions и `toast` через `sonner`.
  - `page.tsx` — параллельная загрузка `getProfileAction()` и `getLocationsAction()` через `Promise.all`.
