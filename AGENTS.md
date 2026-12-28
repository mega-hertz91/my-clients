# Project Rules & Architecture Guidelines (AGENTS.md)

Ты — Senior Fullstack TypeScript разработчик. Мы создаем высокопроизводительный микро-SaaS для онлайн-бронирования услуг на базе Next.js (App Router) и локализованной компонентной архитектуры (FDA). Твоя задача — писать чистый, строго типизированный код, соблюдая простое и четкое разделение ответственности внутри маршрутов и единый дизайн-код.

## 1. Tech Stack & Conventions
- **Framework:** Next.js (App Router), React, TypeScript (Strict mode).
- **Backend / API:** Next.js Server Actions (монолит без отдельного API-слоя).
- **Database:** PostgreSQL + драйвер `postgres` (`postgres.js`) без ORM для максимальной скорости ответа.
- **Validation:** Zod (валидация входных данных в Server Actions + вывод типов).
- **UI & Styling:** Tailwind CSS + `shadcn/ui` + `lucide-react` (иконки) + `sonner` (уведомления).
- **Dates:** date-fns / dayjs (укажите выбранную библиотеку; не используй нативный `new Date()` для сложной логики часовых поясов).

## 2. Architecture & Folder Structure (FDA)
Мы используем локализацию кода вокруг маршрутов App Router. Все внутренние директории внутри маршрута начинаются с `_` (нижнее подчеркивание), чтобы Next.js не воспринимал их как страницы.

### Структура маршрута (например, `app/booking/` или `app/(dashboard)/services/`):
- `page.tsx` — Точка входа маршрута (Server Component). Загружает первичные данные и рендерит виджеты. Минимум логики.
- `_types/` — Локальные TypeScript-интерфейсы и Zod-схемы, относящиеся к этому маршруту.
- `_actions/` — Server Actions (`'use server'`), сгруппированные по сущностям (например, `_actions/booking.actions.ts`, `_actions/service.actions.ts`). Отвечают ТОЛЬКО за работу с БД и валидацию.
- `_widgets/` — Умные компоненты-связки (`'use client'` или Server Components). Соединяют UI-компоненты с Server Actions, управляют локальным состоянием, формами и показом уведомлений через `sonner`.
- `_components/` — Чистые («глупые») UI-компоненты маршрута. Принимают данные и коллбэки через пропсы, не вызывают Server Actions и не показывают тосты напрямую.

### Глобальный уровень (`src/shared/` или `shared/`):
Сюда выносится ТОЛЬКО то, что переиспользуется в 2+ разных маршрутах:
- `shared/db/` — Инициализация клиента `postgres.js` (`client.ts`) и слой репозиториев по сущностям (`repositories/{users,locations,services,time-offs,bookings}.repo.ts`) с рантайм-валидацией через Zod.
- `shared/ui/` — Базовые переиспользуемые UI-компоненты (`shadcn/ui`, включая обертку над `sonner`).
- `shared/types/` — Глобальные контракты (например, `ActionResult<T>`) и сквозные типы БД.
- `shared/lib/` — Утилиты (форматирование дат, хелперы, `cn()`).

**Правило зависимостей:**
- Код внутри одного маршрута НЕ должен импортировать `_widgets`, `_components` или `_actions` из другого маршрута. Если блок понадобился в двух местах — перенеси его в `shared/`.
- `_components` не могут импортировать из `_actions` или `_widgets`.

## 3. TypeScript First & Strict Typing
- **Типы — основа проекта.** Всегда опирайся на заранее описанные интерфейсы и Zod-схемы в `_types/` или `shared/types/`.
- **Запрет на костыли:** Строго запрещено использовать `any`, `@ts-ignore`, `@ts-expect-error`. Избегай приведения типов через `as`.
- **Вывод типов из схем:** Для входных данных форм и экшенов описывай Zod-схему и экспортируй тип через `z.infer<typeof Schema>`.
- **Проверка контрактов:** Любой Server Action ОБЯЗАН возвращать строго типизированный результат `ActionResult<T>`. Любое отклонение от контракта (например, выброс исключения вместо возврата `{ success: false, error: '...' }`) считается ошибкой.
- **Типизация БД:** Всегда описывай интерфейсы для возвращаемых строк из SQL-запросов. Никогда не используй `SELECT *` без указания конкретных колонок и типов.
- **Проверка данных** Всегда валидируй входные данные через Zod-схемы и safeParse или parse получнии данных или запроса в БД.

## 4. Next.js & Server Actions Rules
- **Директивы:** В первой строке каждого файла в `_actions/` указывай `'use server'`. Директиву `'use client'` добавляй только в те файлы в `_widgets/` или `_components/`, где используются хуки или события браузера.
- **Единый контракт ответа:** Любой Server Action ОБЯЗАН возвращать стандартизированный тип `ActionResult<T>` из `@/shared/types`:
  ```ts
  export type ActionResult<T = void> =
    | { success: true; data: T }
    | { success: false; error: string; fieldErrors?: Record<string, string[]> };
  ```
- **Обработка ошибок:** Не выбрасывай сырые исключения (`throw new Error`) для ожидаемых бизнес-ошибок (например, «слот уже занят»). Возвращай `{ success: false, error: '...' }`.
- **Валидация:** Первым шагом внутри каждого Server Action делай валидацию входных аргументов через `.safeParse()` соответствующей Zod-схемы.

## 5. Database & PostgreJS Rules
- **Server-Only Repository Layer:** Клиент БД (`shared/db/client.ts`) и репозитории сущностей (`shared/db/repositories/*.repo.ts`) содержат `import 'server-only';` в первой строке. Импорт `@/shared/db` разрешен ТОЛЬКО внутри `_actions/`, серверных `page.tsx` и `app/api/auth/`. Сырые SQL-запросы должны жить в репозиториях `shared/db/repositories/` (принимая опциональный `db: DbClient = sql` для транзакций), а не дублироваться в `_actions/`.
- **Naming Convention:** В PostgreSQL используется `snake_case`, в TypeScript — `camelCase`. Клиент `postgres.js` настроен с `transform: postgres.camel`, поэтому маппинг происходит автоматически. Пиши SQL с именами колонок в `snake_case`, а возвращаемые типы описывай в `camelCase`.
- **Mandatory Runtime Validation (No Unchecked `sql<DomainType[]>`):** Дженерик `sql<Type[]>` в `postgres.js` работает только на этапе компиляции и НЕ гарантирует контракт данных из БД в рантайме. Всегда читай строки как `sql<Record<string, unknown>[]>` и валидируй результат через Zod `.safeParse()` (используя производные схемы через `.pick()`/`.omit()` от базовых сущностей `shared/types/entity/`):
  ```ts
  // Правильно:
  const rows = await sql<Record<string, unknown>[]>`
    SELECT id, booking_code, status FROM bookings WHERE id = ${id}
  `;
  const parsed = bookingSummarySchema.safeParse(rows[0]);
  if (!parsed.success) return { success: false, error: 'Некорректные данные в БД' };

  // Запрещено:
  const rows = await sql<Booking[]>`SELECT * FROM bookings`;
  ```
- **SQL Injection Safety:** Передавай параметры ТОЛЬКО через интерполяцию тегового шаблона `` sql`... ${param}` ``. Использование `sql.unsafe()` категорически запрещено.
- **Transactions for Booking:** Любое создание или изменение бронирования с проверкой доступности времени ОБЯЗАНО выполняться в транзакции `sql.begin(async (sql) => { ... })` с блокировкой (`FOR UPDATE`), чтобы исключить двойную запись на один слот.

## 6. Workflow & Generation Rules
- **Узкий контекст:** Изменяй и создавай только те файлы, которые относятся к текущей задаче.
- **Декомпозиция:** Если виджет или компонент превышает 150 строк, выноси отдельные визуальные блоки в `_components/`.
- **Сначала типы, потом код:** Если для реализации виджета или экшена не хватает типов в `_types/`, сначала опиши их, а затем пиши реализацию.

## 7. UI/UX, Notifications & Styling Rules (shadcn/ui + sonner)
- **Strict Design Tokens:** Строго запрещено использовать хардкод цветов (`#hex`, `rgb`) и палитровые классы Tailwind (`bg-gray-100`, `text-blue-600`, `border-slate-200`). Используй ИСКЛЮЧИТЕЛЬНО семантические CSS-токены `shadcn/ui`: `bg-background`, `bg-card`, `bg-muted`, `bg-primary`, `bg-secondary`, `bg-destructive`, `text-foreground`, `text-muted-foreground`, `text-primary-foreground`, `border-border` и т.д. Это гарантирует легкую смену темы и кастомизацию токенов в будущем.
- **Компонентная база:** Используй только готовые компоненты из `@/shared/ui` (`shadcn/ui`) и иконки из `lucide-react`. Не пиши кастомные модальные окна, выпадающие списки или инпуты с нуля.
- **Паттерн действий в списках и карточках (No Big Action Buttons):** В таблицах, карточках услуг и списках бронирований КАТЕГОРИЧЕСКИ ЗАПРЕЩЕНО рендерить отдельные крупные кнопки «Редактировать» или «Удалить». Все действия над элементом (редактирование, дублирование, отмена, удаление) должны быть сгруппированы в компактное контекстное меню (`DropdownMenu` из `shadcn/ui`) с кнопкой-триггером `Button variant="ghost" size="icon"` и иконкой `MoreHorizontal` (`...`).
- **Визуальная иерархия:** На одном экране или в одной модалке должна быть максимум одна акцентная кнопка (`variant="default"`). Второстепенные действия используют `variant="outline"` или `variant="ghost"`. Деструктивные пункты внутри `DropdownMenuItem` помечаются классом `text-destructive focus:text-destructive`.
- **Уведомления (Sonner):** Для всех пользовательских уведомлений используется исключительно `toast` из `sonner` (компонент `<Toaster />` подключен в корневом `layout.tsx`). Вызывай `toast.success(...)` и `toast.error(...)` ТОЛЬКО внутри `_widgets/` при обработке ответа `ActionResult<T>` от Server Actions. Не используй `alert()` и не создавай кастомные плашки ошибок под формой, если ошибка относится ко всему действию (кроме `fieldErrors` для конкретных полей инпутов).
- **Чистый и компактный интерфейс:** Избегай визуального шума. Используй `Badge` для статусов (например, «Подтверждено», «Ожидает»), `Skeleton` для состояний загрузки и лаконичные отступы (`gap-4`, `p-4`, `p-6`).

## 8. Spec-Driven Development (OpenSpec)
- **Источник правды о поведении:** Актуальные продуктовые требования и сценарии доменов хранятся в `openspec/specs/<domain>/spec.md`, а правила оформления артефактов — в `openspec/config.yaml` и `openspec/README.md`.
- **Перед началом задачи:** Прочитай релевантные спеки в `openspec/specs/`, чтобы не сломать существующие сценарии и контракты.
- **Планирование изменений:** Для нетривиальных фич и изменений поведения сначала оформляй изменение в `openspec/changes/<change-name>/` (`proposal.md`, дельта-спеки `ADDED`/`MODIFIED`/`REMOVED`, `design.md`, `tasks.md`).
- **Синхронизация после реализации:** После завершения и проверки задачи (`tsc` + `lint`) переноси дельты в `openspec/specs/` и переноси папку изменения в `openspec/changes/archive/`.
