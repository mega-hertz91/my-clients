# Profile Specification

## Purpose
Определяет просмотр и редактирование личных данных мастера/администратора и параметров генерации слотов записи (`slot_step_minutes`, `buffer_minutes`) на странице `/admin/profile`.

## Requirements

### Requirement: Загрузка профиля текущего пользователя
Система SHALL загружать профиль авторизованного пользователя через `getProfileAction` из таблицы `users` с явным перечнем безопасных колонок (исключая `password_hash` и `schedule`) и валидировать полученную строку через `profileSchema`.

#### Scenario: Успешная загрузка страницы профиля
- **WHEN** авторизованный пользователь открывает `/admin/profile`
- **THEN** серверный компонент вызывает `getProfileAction`, получает валидированный объект `Profile`
- **AND** отображает сводку `ProfileSummary` и форму редактирования `ProfileFormWidget` с текущими значениями

#### Scenario: Попытка загрузки профиля без авторизации
- **WHEN** `getProfileAction` вызывается при отсутствии текущей сессии
- **THEN** экшен SHALL вернуть `{ success: false, error: 'Необходимо авторизоваться' }`
- **AND** страница отображает компонент `Alert` с вариантом `destructive`

#### Scenario: Профиль отсутствует в БД или не проходит валидацию схемы
- **WHEN** запись пользователя по `id` не найдена либо данные из БД не соответствуют `profileSchema`
- **THEN** `getProfileAction` SHALL вернуть `{ success: false, error: ... }` без выброса необработанного исключения

### Requirement: Редактирование и сохранение профиля
Система SHALL позволять авторизованному пользователю обновлять редактируемые поля профиля (`fullName`, `username`, `email`, `phone`, `slug`, `avatarUrl`, `bio`, `slotStepMinutes`, `bufferMinutes`) через `updateProfileAction` с валидацией по `updateProfileSchema`.

#### Scenario: Успешное обновление профиля
- **WHEN** авторизованный пользователь отправляет валидные данные формы профиля
- **THEN** `updateProfileAction` обновляет запись текущего пользователя (`WHERE id = user.id`), валидирует возвращённую строку по `profileSchema` и вызывает `revalidatePath('/admin/profile')`
- **AND** `ProfileFormWidget` обновляет локальное состояние сводки `ProfileSummary` и показывает уведомление `toast.success`

#### Scenario: Валидация ограничений полей профиля
- **WHEN** пользователь отправляет форму с некорректными полями (например, `fullName` < 2 символов, `username` с недопустимыми символами, невалидный `email`, `slug` вне `[a-z0-9-]`, `avatarUrl` без `http://`/`https://`, `slotStepMinutes` вне 5..120, `bufferMinutes` вне 0..60)
- **THEN** `updateProfileAction` SHALL вернуть `success: false`, `fieldErrors` по каждому ошибочному полю и сохранённые `values`
- **AND** `ProfileFormWidget` показывает уведомление `toast.error`

### Requirement: Управление локациями мастера в профиле
Система SHALL позволять авторизованному пользователю на странице `/admin/profile` просматривать список своих локаций (`locations`), создавать новые локации, редактировать существующие (название, адрес, описание, IANA часовой пояс, флаг активности `isActive`) и удалять свои локации через Server Actions в `app/admin/profile/_actions/location.actions.ts`.

#### Scenario: Загрузка списка локаций текущего пользователя
- **WHEN** авторизованный пользователь открывает `/admin/profile`
- **THEN** `getLocationsAction` загружает локации из таблицы `locations` для `WHERE user_id = user.id` (отсортированные по `created_at ASC`), валидирует строки через `locationSchema` и передаёт их в `ProfileLocationsWidget`

#### Scenario: Создание новой локации
- **WHEN** пользователь заполняет форму новой локации (`title` 2–100 символов, `address` 5–255 символов, необязательное `description` до 1000 символов, IANA `timezone`, `isActive`) и отправляет её
- **THEN** `createLocationAction` валидирует ввод по `createLocationSchema`, вставляет запись в `locations` с `user_id = user.id`, вызывает `revalidatePath('/admin/profile')` и возвращает `{ success: true, data: Location }`
- **AND** `ProfileLocationsWidget` добавляет локацию в список, закрывает `Drawer` и показывает `toast.success`

#### Scenario: Редактирование и переключение активности своей локации
- **WHEN** пользователь выбирает «Редактировать» или «Скрыть»/«Активировать» в компактном меню `DropdownMenu` карточки локации и сохраняет изменения
- **THEN** `updateLocationAction` валидирует данные по `updateLocationSchema`, обновляет запись для `WHERE id = $1 AND user_id = $2`, вызывает `revalidatePath('/admin/profile')` и возвращает `{ success: true, data: Location }`
- **AND** виджет обновляет список и показывает `toast.success`

#### Scenario: Удаление своей локации
- **WHEN** пользователь выбирает «Удалить» в меню `DropdownMenu` карточки локации
- **THEN** `deleteLocationAction` выполняет `DELETE FROM locations WHERE id = $1 AND user_id = $2 RETURNING id`, вызывает `revalidatePath('/admin/profile')` и возвращает `{ success: true, data: { id } }`
- **AND** виджет удаляет локацию из списка и показывает `toast.success`

#### Scenario: Валидация полей или попытка изменить чужую локацию
- **WHEN** переданы невалидные поля локации либо `id`, не принадлежащий текущему пользователю
- **THEN** соответствующий экшен SHALL вернуть `{ success: false, error, fieldErrors? }` без изменения чужих данных
- **AND** виджет отображает `FieldError` (при ошибках полей) и `toast.error` с текстом первой ошибки

#### Scenario: Нормализация опциональных и строковых полей
- **WHEN** пользователь сохраняет пустые значения для `phone`, `avatarUrl` или `bio`, либо вводит `email`/`slug` в верхнем регистре с пробелами по краям
- **THEN** `updateProfileSchema` преобразует пустые опциональные строки в `null`, а `email` и `slug` — к нижнему регистру без крайних пробелов

#### Scenario: Конфликт уникальности `username`, `email` или `slug`
- **WHEN** PostgreSQL возвращает ошибку уникального ограничения (`code = '23505'`) для `username`, `email` или `slug`
- **THEN** `updateProfileAction` SHALL вернуть `success: false` с понятным сообщением и соответствующим ключом в `fieldErrors` (`username`, `email` или `slug`), не перезаписывая введённые пользователем значения
- **AND** `ProfileFormWidget` показывает уведомление `toast.error`

### Requirement: Управление локациями мастера в профиле
Система SHALL позволять авторизованному пользователю на странице `/admin/profile` просматривать список своих локаций (`locations`), создавать новые локации, редактировать существующие (название, адрес, описание, IANA часовой пояс, флаг активности `isActive`) и удалять свои локации через Server Actions в `app/admin/profile/_actions/location.actions.ts`.

#### Scenario: Загрузка списка локаций текущего пользователя
- **WHEN** авторизованный пользователь открывает `/admin/profile`
- **THEN** `getLocationsAction` загружает локации из таблицы `locations` для `WHERE user_id = user.id` (отсортированные по `created_at ASC`), валидирует строки через `locationSchema` и передаёт их в `ProfileLocationsWidget`

#### Scenario: Создание новой локации
- **WHEN** пользователь заполняет форму новой локации (`title` 2–100 символов, `address` 5–255 символов, необязательное `description` до 1000 символов, IANA `timezone`, `isActive`) и отправляет её
- **THEN** `createLocationAction` валидирует ввод по `createLocationSchema`, вставляет запись в `locations` с `user_id = user.id`, вызывает `revalidatePath('/admin/profile')` и возвращает `{ success: true, data: Location }`
- **AND** `ProfileLocationsWidget` добавляет локацию в список, закрывает `Drawer` и показывает `toast.success`

#### Scenario: Редактирование и переключение активности своей локации
- **WHEN** пользователь выбирает «Редактировать» или «Скрыть»/«Активировать» в компактном меню `DropdownMenu` карточки локации и сохраняет изменения
- **THEN** `updateLocationAction` валидирует данные по `updateLocationSchema`, обновляет запись для `WHERE id = $1 AND user_id = $2`, вызывает `revalidatePath('/admin/profile')` и возвращает `{ success: true, data: Location }`
- **AND** виджет обновляет список и показывает `toast.success`

#### Scenario: Удаление своей локации
- **WHEN** пользователь выбирает «Удалить» в меню `DropdownMenu` карточки локации
- **THEN** `deleteLocationAction` выполняет `DELETE FROM locations WHERE id = $1 AND user_id = $2 RETURNING id`, вызывает `revalidatePath('/admin/profile')` и возвращает `{ success: true, data: { id } }`
- **AND** виджет удаляет локацию из списка и показывает `toast.success`

#### Scenario: Валидация полей или попытка изменить чужую локацию
- **WHEN** переданы невалидные поля локации либо `id`, не принадлежащий текущему пользователю
- **THEN** соответствующий экшен SHALL вернуть `{ success: false, error, fieldErrors? }` без изменения чужих данных
- **AND** виджет отображает `FieldError` (при ошибках полей) и `toast.error`
