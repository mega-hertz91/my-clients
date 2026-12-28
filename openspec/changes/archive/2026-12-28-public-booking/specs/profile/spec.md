# Profile Delta Spec

## ADDED Requirements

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
