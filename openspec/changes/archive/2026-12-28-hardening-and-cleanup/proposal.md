# Proposal: Hardening & Cleanup (`hardening-and-cleanup`)

## Проблема / Цель
По результатам аудита кодовой базы относительно `openspec/specs/` и `AGENTS.md` выявлены критические и архитектурные расхождения:
- `pnpm exec tsc --noEmit` падает с 19 ошибками (живой виджет `auth/recovery` + устаревшие моки и `better-sqlite3`);
- отсутствуют проверки владельца (`user_id_snapshot`) в `confirmBooking`/`rejectBooking` и в счётчике статусов заявок;
- `requireUser()` перенаправляет на несуществующий маршрут `/login` вместо `/auth/sign-in`;
- перенос записи в `schedule` выполняется без транзакции `FOR UPDATE` и без проверки конфликтов слотов и отгулов;
- в модуле `requests` нарушены границы FDA (`sql` в `_widgets/`, `SELECT *`, `toast` в `_components/`);
- в ряде компонентов используются хардкод-палитры Tailwind вместо семантических токенов, а 3 файла превышают лимит 150 строк.

Цель изменения — привести проект к 100% прохождению `tsc` и `eslint`, закрыть пробелы изоляции данных и транзакционности и полностью выровнять код с OpenSpec и `AGENTS.md`.

## Входит в скоуп
- Исправление всех 19 ошибок TypeScript и удаление мёртвого legacy-кода (`mock-data.ts`, `shared/lib/db.ts`, `shared/lib/client.ts`, `shared/components/ui/*`, заглушки `app/api/{requests,schedule,users}`, устаревшие mock-экшены и их тесты).
- Исправление редиректа `requireUser()` на `/auth/sign-in` и удаление отладочного `console.log` в `sign-in.action.ts`.
- Усиление безопасности и выравнивание контрактов `ActionResult<Booking>` в `confirmBooking`/`rejectBooking`, а также перенос SQL-запросов `requests` в `_actions/` с фильтром по `user_id_snapshot` и явным перечнем колонок.
- Перенос `toast`-логики `requests` из `_components/` в клиентский виджет `_widgets/`.
- Обёртка `updateScheduleBookingAction` в транзакцию `sql.begin(...)` с `FOR UPDATE` и проверкой пересечений с активными записями и отгулами.
- Замена палитровых классов Tailwind (`bg-white`, `bg-green-100`, `border-gray-300` и др.) на семантические токены `shadcn/ui`.
- Декомпозиция компонентов > 150 строк (`schedule-board.widget.tsx`, `time-offs.widget.tsx`, `week-day-row.tsx`) и удаление дубля `ActionResult` / опечатки `bookingSttausCountSchema`.

## Не входит в скоуп
- Реализация полноценной БД-регистрации (`/auth/sign-up`) и отправки писем восстановления пароля (`/auth/recovery`).
- Создание новых продуктовых разделов (`services`, `locations`, публичное бронирование, `statistics`).
- Изменение схемы БД (`shared/db/schema.sql`).

## Затронутые домены
- `auth`
- `requests`
- `schedule`
- (рефакторинг без изменения поведения: `working-hours`, `shared`)

## Влияние на БД
Изменения DDL (`shared/db/schema.sql`) не требуются. Используются существующие таблицы `bookings`, `time_offs` и индексы `idx_bookings_master_date_active`, `idx_time_offs_user_dates`.
