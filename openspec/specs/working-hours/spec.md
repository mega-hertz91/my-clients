# Working Hours Specification

## Purpose
Определяет управление базовым недельным графиком работы мастера (`users.schedule`) и исключениями графика / отгулами (`time_offs`) в разделе `/admin/working-hours` и подразделе `/admin/working-hours/time-offs`.

## Requirements

### Requirement: Навигация раздела графика работы
Система SHALL предоставлять общий layout `app/admin/working-hours/layout.tsx` с заголовком «График работы» и переключателем `WorkingHoursNav` между базовым недельным графиком (`/admin/working-hours`) и отгулами (`/admin/working-hours/time-offs`).

#### Scenario: Переключение между вкладками графика и отгулов
- **WHEN** пользователь находится в `/admin/working-hours` и переходит на вкладку «Отгулы»
- **THEN** открывается маршрут `/admin/working-hours/time-offs` с сохранением общего заголовка и навигации раздела

### Requirement: Загрузка и нормализация базового недельного расписания
Система SHALL загружать JSONB-поле `users.schedule` текущего пользователя через `getWeeklyScheduleAction` и нормализовать его функцией `normalizeWeeklySchedule` к полному массиву из 7 дней (`dayOfWeek` от 1 до 7).

#### Scenario: Загрузка графика с неполным или legacy-форматом JSONB
- **WHEN** поле `users.schedule` в БД пусто, содержит не все 7 дней или использует устаревший ключ `day` вместо `dayOfWeek`
- **THEN** `normalizeWeeklySchedule` SHALL сопоставить валидные дни (поддерживая `dayOfWeek` и `day`) и дополнить недостающие дни значениями из `DEFAULT_WEEK_SCHEDULE` (Пн–Чт 09:00–18:00 с обедом 13:00–14:00, Пт 09:00–17:00 с обедом 13:00–14:00, Сб–Вс выходные)

#### Scenario: Неавторизованный запрос графика
- **WHEN** `getWeeklyScheduleAction` вызывается без активной сессии
- **THEN** экшен SHALL вернуть `{ success: false, error: 'Необходимо авторизоваться' }`

### Requirement: Редактирование и сохранение недельного расписания
Система SHALL позволять мастеру включать/выключать рабочие дни, настраивать часы работы и обеденный перерыв в `WeeklyScheduleWidget` и сохранять ровно 7 уникальных дней через `updateWeeklyScheduleAction`.

#### Scenario: Сохранение валидного недельного расписания
- **WHEN** пользователь изменяет один или несколько дней и нажимает «Сохранить»
- **THEN** `updateWeeklyScheduleAction` валидирует массив через `updateWeeklyScheduleSchema` (7 уникальных дней 1..7), сортирует по `dayOfWeek`, сохраняет JSONB в `users.schedule` и вызывает `revalidatePath('/admin/working-hours')`
- **AND** виджет синхронизирует сохранённое состояние, деактивирует кнопки «Сохранить»/«Отменить» и показывает `toast.success`

#### Scenario: Откат несохранённых изменений
- **WHEN** пользователь внёс изменения в черновик графика и нажимает «Отменить»
- **THEN** `WeeklyScheduleWidget` восстанавливает последнее сохранённое состояние без обращения к серверу

#### Scenario: Нарушение временных границ рабочего дня или обеда
- **WHEN** для рабочего дня (`isWorking: true`) передано `endMinutes <= startMinutes`, указана только одна граница перерыва (`breakStartMinutes` или `breakEndMinutes`), `breakEndMinutes <= breakStartMinutes`, либо перерыв выходит за пределы `[startMinutes, endMinutes]`
- **THEN** `updateWeeklyScheduleAction` SHALL вернуть `{ success: false, error, fieldErrors }` без изменения записи в БД
- **AND** `WeeklyScheduleWidget` показывает уведомление `toast.error`

### Requirement: Просмотр, создание и удаление отгулов (`time_offs`)
Система SHALL позволять мастеру просматривать список своих отгулов, добавлять новые отгулы на весь день/период или часть одного дня через `createTimeOffAction` и удалять свои отгулы через `deleteTimeOffAction`. Отгулы перекрывают базовое расписание и обеденные перерывы.

#### Scenario: Просмотр списка отгулов
- **WHEN** авторизованный пользователь открывает `/admin/working-hours/time-offs`
- **THEN** `getTimeOffsAction` SHALL вернуть записи из `time_offs` для `user_id = user.id`, отсортированные по `start_date ASC, start_minutes ASC NULLS FIRST, created_at DESC`

#### Scenario: Создание отгула на весь день или диапазон дат
- **WHEN** пользователь создаёт отгул в режиме `isFullDay = true` с `endDate >= startDate` и необязательной причиной `reason` (до 255 символов)
- **THEN** `createTimeOffAction` сохраняет запись в `time_offs` со значениями `start_minutes = NULL` и `end_minutes = NULL`, вызывает `revalidatePath('/admin/working-hours/time-offs')` и возвращает созданный `TimeOff`
- **AND** `TimeOffsWidget` добавляет отгул в отсортированный список, закрывает `Drawer` и показывает `toast.success`

#### Scenario: Создание частичного отгула в пределах одного дня
- **WHEN** пользователь создаёт отгул в режиме `isFullDay = false` с `startDate === endDate` и валидным интервалом `endMinutes > startMinutes`
- **THEN** `createTimeOffAction` сохраняет запись в `time_offs` с указанными `start_minutes` и `end_minutes` и возвращает созданный `TimeOff`

#### Scenario: Невалидный диапазон дат или времени отгула
- **WHEN** передано `endDate < startDate`, либо при `isFullDay = false` заданы разные даты (`startDate !== endDate`), отсутствуют границы времени или `endMinutes <= startMinutes`
- **THEN** `createTimeOffAction` SHALL вернуть `{ success: false, error, fieldErrors }`
- **AND** `TimeOffsWidget` отображает ошибки под соответствующими полями (`FieldError`) и показывает `toast.error`

#### Scenario: Удаление отгула текущего пользователя
- **WHEN** пользователь удаляет свой отгул по `id`
- **THEN** `deleteTimeOffAction` выполняет `DELETE FROM time_offs WHERE id = $1 AND user_id = $2 RETURNING id` и вызывает `revalidatePath('/admin/working-hours/time-offs')`
- **AND** `TimeOffsWidget` удаляет элемент из списка и показывает `toast.success`

#### Scenario: Попытка удалить несуществующий или чужой отгул
- **WHEN** `deleteTimeOffAction` получает `id`, не принадлежащий текущему пользователю или отсутствующий в `time_offs`
- **THEN** экшен SHALL вернуть `{ success: false, error: 'Отгул не найден' }`
