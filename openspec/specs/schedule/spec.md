# Schedule Specification

## Purpose
Определяет отображение расписания подтверждённых записей мастера с группировкой по дням и курсорной пагинацией на странице `/admin/schedule`, а также быстрый просмотр, редактирование и отмену записей.

## Requirements

### Requirement: Загрузка подтверждённых записей с группировкой по дням и курсорной пагинацией
Система SHALL загружать подтверждённые записи (`status = 'confirmed'`) текущего пользователя (`user_id_snapshot = user.id`) через `getScheduleDaysAction`, группируя их по `booking_date` на стороне PostgreSQL и поддерживая курсорную пагинацию по дате.

#### Scenario: Первичная загрузка расписания
- **WHEN** авторизованный пользователь открывает `/admin/schedule`
- **THEN** `ScheduleListWidget` вызывает `getScheduleDaysAction({ cursorDate: null, limit: 7 })`
- **AND** экшен возвращает группы дней (`date`, `isToday`, `totalCount`, `bookings`), отсортированные по `booking_date ASC`, где записи внутри каждого дня отсортированы по `start_minutes ASC, id ASC`, а также `nextCursor` и `hasMore`

#### Scenario: Подгрузка следующей страницы дней
- **WHEN** пользователь достигает конца списка при `hasMore === true` и `nextCursor !== null`
- **THEN** `ScheduleBoardWidget` запрашивает `getScheduleDaysAction({ cursorDate: nextCursor, limit: 7 })` (фильтр `booking_date > cursorDate`) и дописывает новые группы в конец списка
- **AND** при ошибке запроса показывается `toast.error`

#### Scenario: Некорректные параметры пагинации или отсутствие авторизации
- **WHEN** `getScheduleDaysAction` вызывается без сессии или с `limit` вне диапазона `1..30` / невалидной `cursorDate`
- **THEN** экшен SHALL вернуть `{ success: false, error }` (и `fieldErrors` при ошибке схемы)

### Requirement: Быстрый просмотр деталей записи
Система SHALL позволять мастеру открыть любую запись из списка в боковой/нижней панели `Drawer` (`mode = 'view'`) для просмотра полной информации (`BookingQuickView`).

#### Scenario: Открытие карточки быстрого просмотра
- **WHEN** пользователь выбирает просмотр записи в `ScheduleList`
- **THEN** открывается `Drawer` с заголовком «Детали записи», именем клиента, `bookingCode`, содержимым `BookingQuickView` и действиями «Отменить запись» и «Редактировать»

### Requirement: Редактирование подтверждённой записи
Система SHALL позволять мастеру редактировать дату, время начала, имя клиента, телефон и комментарий записи через `Drawer` (`mode = 'edit'`) и серверный экшен `updateScheduleBookingAction`, выполняя проверку доступности времени в транзакции PostgreSQL с блокировкой `FOR UPDATE`.

#### Scenario: Успешное обновление записи без конфликта слотов
- **WHEN** авторизованный пользователь отправляет валидные поля (`bookingDate`, `startTime`, `clientName`, `clientPhone`, `clientComment`) и новый интервал `[startMinutes, startMinutes + totalDurationMinutes]` не выходит за 1440 минут, не пересекается с активными записями мастера и не перекрыт отгулами (`time_offs`)
- **THEN** `updateScheduleBookingAction` в транзакции `sql.begin(...)` с `FOR UPDATE` обновляет запись для `WHERE id = bookingId AND user_id_snapshot = user.id`, пересчитывает `end_minutes` и вызывает `revalidatePath('/admin/schedule')`
- **AND** `ScheduleBoardWidget` обновляет запись в группах дней, переключает `Drawer` в режим `view` и показывает `toast.success`

#### Scenario: Конфликт со свободным слотом или отгулом при переносе записи
- **WHEN** новый интервал времени пересекается с другой активной записью мастера (`status NOT IN ('cancelled', 'no_show')`), перекрыт отгулом в `time_offs` либо выходит за пределы суток (`endMinutes > 1440`)
- **THEN** транзакция MUST вернуть `success: false` с понятным сообщением об ошибке без изменения записи в БД
- **AND** `ScheduleBoardWidget` показывает уведомление `toast.error`

#### Scenario: Ошибка валидации полей при редактировании записи
- **WHEN** форма редактирования содержит невалидную дату, время вне `00:00..23:59` или некорректные контакты клиента
- **THEN** `updateScheduleBookingAction` SHALL вернуть `success: false`, `fieldErrors` и введённые `values`
- **AND** `ScheduleBoardWidget` показывает `toast.error`

#### Scenario: Попытка редактировать чужую или несуществующую запись
- **WHEN** `updateScheduleBookingAction` не находит запись по паре `(bookingId, user.id)` или получает невалидный UUID
- **THEN** экшен SHALL вернуть `success: false` с сообщением «Запись не найдена»

### Requirement: Отмена подтверждённой записи из расписания
Система SHALL позволять мастеру отменить только собственную подтверждённую запись из списка расписания или из `Drawer` быстрого просмотра через `rejectBooking(id)`, возвращающий `ActionResult<Booking>`.

#### Scenario: Успешная отмена записи
- **WHEN** авторизованный пользователь инициирует отмену своей записи
- **THEN** `rejectBooking(id)` обновляет `bookings.status = 'cancelled'` для `WHERE id = $1 AND user_id_snapshot = $2`, инвалидирует `requests-list` и `/admin/schedule` и возвращает `{ success: true, data: booking }`
- **AND** `ScheduleBoardWidget` удаляет запись из текущей группы дня (удаляя пустую группу дня), закрывает `Drawer` при необходимости и показывает `toast.success`

#### Scenario: Ошибка при отмене записи
- **WHEN** `rejectBooking(id)` возвращает `{ success: false, error }` или завершается исключением
- **THEN** `ScheduleBoardWidget` оставляет список без изменений и показывает `toast.error` с текстом ошибки
