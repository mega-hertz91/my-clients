# Requests Specification

## Purpose
Определяет обработку входящих онлайн-заявок клиентов на странице `/admin/requests`: фильтрацию по статусам с отображением счётчиков, кэшируемый просмотр списка заявок и их подтверждение или отклонение мастером.

## Requirements

### Requirement: Фильтрация заявок по статусу и отображение счётчиков
Система SHALL отображать на странице `/admin/requests` панель фильтрации `BookingStatusFilter` со счётчиками заявок текущего пользователя (`user_id_snapshot = user.id`) по статусам `pending` («Ожидают») и `cancelled` («Отменённые»), загружаемыми через Server Action `getRequestStatusCountsAction` с кэшированием `cacheTag('requests-list')`.

#### Scenario: Загрузка счётчиков статусов текущего мастера
- **WHEN** авторизованный пользователь открывает `/admin/requests`
- **THEN** `BookingStatusFilterWidget` вызывает `getRequestStatusCountsAction()`, который подсчитывает записи в `bookings` только для `user_id_snapshot = user.id` и статусов `('pending', 'cancelled')`, валидирует результат через `bookingStatusCountSchema` и передаёт в `BookingStatusFilter`

#### Scenario: Переключение активного статуса через URL query
- **WHEN** пользователь выбирает вкладку статуса (например, `?status=cancelled`)
- **THEN** URL обновляется параметром `status` без прокрутки вверх (`scroll={false}`), а активная вкладка выделяется акцентным стилем
- **AND** при отсутствии параметра `status` или передаче невалидного значения `BookingStatusFilter` SHALL использовать статус по умолчанию `pending`

### Requirement: Просмотр списка заявок текущего пользователя
Система SHALL отображать список заявок авторизованного пользователя (`user_id_snapshot = user.id`) для валидированного через `bookingStatusSchema` статуса через `RequestsListWidget` и Server Action `getRequestsByStatusAction` (с явным перечнем колонок и кэшированием `cacheTag('requests-list')`).

#### Scenario: Отображение списка заявок по выбранному статусу
- **WHEN** авторизованный пользователь открывает `/admin/requests` (с параметром `?status=...` или без него)
- **THEN** `getRequestsByStatusAction` проверяет сессию, валидирует `status` (фолбэк `pending`) и загружает до 30 последних записей пользователя, отсортированных по `created_at DESC`
- **AND** `RequestsListClientWidget` передаёт коллбэки подтверждения/отклонения в чистый компонент `RequestsList`, который рендерит карточки `BookingCard`

#### Scenario: Пустой список заявок
- **WHEN** по выбранному статусу у текущего пользователя нет заявок
- **THEN** `RequestsList` отображает состояние пустого списка `EmptyRequests`

#### Scenario: Ошибка БД при загрузке заявок или счётчиков
- **WHEN** `getRequestsByStatusAction` или `getRequestStatusCountsAction` возвращает `{ success: false, error }`
- **THEN** виджет SHALL отобразить `Alert` с вариантом `destructive` и текстом ошибки

### Requirement: Подтверждение и отклонение входящей заявки
Система SHALL позволять мастеру подтвердить только свою заявку (`pending` -> `confirmed`) через `confirmBooking` или отклонить её (`pending` -> `cancelled`) через `rejectBooking`, возвращая `ActionResult<Booking>` и инвалидируя кэш `requests-list` и `/admin/schedule`.

#### Scenario: Успешное подтверждение собственной заявки
- **WHEN** авторизованный пользователь подтверждает принадлежащую ему заявку
- **THEN** `confirmBooking(id)` валидирует `id` через `UUIDSchema`, обновляет `bookings.status = 'confirmed'` для `WHERE id = $1 AND user_id_snapshot = $2`, вызывает `updateTag('requests-list')` и `revalidatePath('/admin/schedule')` и возвращает `{ success: true, data: booking }`
- **AND** `RequestsListClientWidget` показывает уведомление `toast.success` с кодом заявки (`bookingCode`)

#### Scenario: Успешное отклонение собственной заявки
- **WHEN** авторизованный пользователь отклоняет принадлежащую ему заявку
- **THEN** `rejectBooking(id)` валидирует `id` через `UUIDSchema`, обновляет `bookings.status = 'cancelled'` для `WHERE id = $1 AND user_id_snapshot = $2`, вызывает `updateTag('requests-list')` и `revalidatePath('/admin/schedule')` и возвращает `{ success: true, data: booking }`
- **AND** `RequestsListClientWidget` показывает уведомление `toast.success` с кодом заявки (`bookingCode`)

#### Scenario: Попытка изменить чужую или несуществующую заявку
- **WHEN** `confirmBooking(id)` или `rejectBooking(id)` вызывается для `id`, не принадлежащего текущему пользователю или отсутствующего в БД
- **THEN** экшен SHALL вернуть `{ success: false, error: 'Запись не найдена' }` без изменения данных
- **AND** виджет показывает уведомление `toast.error`
