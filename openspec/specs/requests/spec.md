# Requests Specification

## Purpose
Определяет обработку входящих онлайн-заявок клиентов на странице `/admin/requests`: фильтрацию по статусам через `HeaderTabs`, минималистичный список с `SwipeableRow`, `RequestDrawer` для просмотра/подтверждения и подтверждение отклонения через `AlertDialog`.

## Requirements

### Requirement: Фильтрация заявок по статусу и отображение счётчиков
Система SHALL отображать фильтр статусов заявок на `/admin/requests` через общий компонент `HeaderTabs`: если доступно 2 и более статуса (`pending`, `cancelled`), они отображаются рядом со счётчиками и выделением активного `primary`; если статусов `<= 1`, панель фильтра не отображается.

#### Scenario: Скрытие фильтра при единственном статусе
- **WHEN** в результатах `getRequestStatusCountsAction` присутствует только 1 статус (или 0)
- **THEN** `BookingStatusFilter` через `HeaderTabs` не рендерится в хедере

#### Scenario: Переключение статуса при наличии 2+ вкладок
- **WHEN** в результатах `getRequestStatusCountsAction` присутствуют оба статуса (`pending`, `cancelled`) и пользователь нажимает на вкладку
- **THEN** URL обновляется параметром `?status=...` без прокрутки вверх, а активная вкладка выделяется `bg-primary text-primary-foreground`

### Requirement: Просмотр списка заявок текущего пользователя
Система SHALL отображать список заявок авторизованного пользователя (`user_id_snapshot = user.id`) в виде минималистичных строк `RequestRow` (без `DropdownMenu`) внутри `SwipeableRow`. Тап по строке открывает свайпаемый `RequestDrawer` с полной информацией о заявке и действиями подтверждения/отклонения.

#### Scenario: Отображение минималистичного списка и открытие `RequestDrawer`
- **WHEN** авторизованный пользователь открывает `/admin/requests` и нажимает на строку заявки
- **THEN** `RequestsList` отображает компактные карточки (дата, время, клиент, услуги, сумма) без `DropdownMenu`
- **AND** по клику открывается `RequestDrawer` с полными деталями заявки и кнопками «Отклонить» и «Подтвердить»

#### Scenario: Пустой список заявок
- **WHEN** по выбранному статусу у текущего пользователя нет заявок
- **THEN** `RequestsList` отображает состояние пустого списка `EmptyRequests`

#### Scenario: Ошибка БД при загрузке заявок или счётчиков
- **WHEN** `getRequestsByStatusAction` или `getRequestStatusCountsAction` возвращает `{ success: false, error }`
- **THEN** виджет SHALL отобразить `Alert` с вариантом `destructive` и текстом ошибки

### Requirement: Подтверждение и отклонение входящей заявки
Система SHALL позволять мастеру подтвердить заявку из `RequestDrawer` через `confirmBooking` или отклонить её свайпом вправо по строке (`SwipeableRow`) либо из `RequestDrawer` после обязательного подтверждения в `ConfirmActionDialog` (`AlertDialog`).

#### Scenario: Успешное подтверждение собственной заявки из `RequestDrawer`
- **WHEN** пользователь открывает заявку в `RequestDrawer` и нажимает «Подтвердить»
- **THEN** `confirmBooking(id)` обновляет статус на `confirmed`, инвалидирует `requests-list`, `public-booking-slots` и `/admin/schedule`
- **AND** `RequestDrawer` закрывается и `RequestsListClientWidget` показывает `toast.success` с `bookingCode`

#### Scenario: Отклонение заявки через свайп вправо с подтверждением в `AlertDialog`
- **WHEN** пользователь свайпает вправо по строке заявки в статусе `pending`, нажимает «Отклонить» и подтверждает в `ConfirmActionDialog`
- **THEN** `rejectBooking(id)` обновляет статус на `cancelled`, инвалидирует `requests-list`, `public-booking-slots` и `/admin/schedule`
- **AND** `RequestsListClientWidget` показывает `toast.success` с `bookingCode`

#### Scenario: Попытка изменить чужую или несуществующую заявку
- **WHEN** `confirmBooking(id)` или `rejectBooking(id)` вызывается для `id`, не принадлежащего текущему пользователю или отсутствующего в БД
- **THEN** экшен SHALL вернуть `{ success: false, error: 'Запись не найдена' }` без изменения данных
- **AND** виджет показывает уведомление `toast.error`
