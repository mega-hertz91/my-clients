# Design: Mobile UX Polish, Themes & Quick Booking

## 1. Схема БД и репозитории
Изменения DDL (`shared/db/schema.sql`) не требуются.
Для «Быстрой записи» переиспользуем существующие репозитории `shared/db/repositories/`:
- `getUserById`, `getUserScheduleById`, `getLocationsByUserId`, `getServicesByUserId`, `getUpcomingTimeOffsByUserId`
- `getActiveBookingIntervalsForDate`, `getTimeOffsForDate`, `createBooking`
- Дополнительно добавим в `shared/db/repositories/users.repo.ts` хелпер `lockUserForBookingById(id, db)` (`SELECT id, full_name, schedule, slot_step_minutes, buffer_minutes FROM users WHERE id = ${id} FOR UPDATE` с валидацией `lockedUserBookingRowSchema`), чтобы «Быстрая запись» и публичная запись одинаково защищали от phantom-вставок.
- Чистые функции расчёта слотов (`computeAvailableSlots`, `getBookingDateWindow`, `isDateWithinHorizon`, `buildDateOptions`) переносятся из `app/booking/[slug]/_types/slots.ts` в `shared/lib/slots.ts` (правило переиспользования в 2+ маршрутах: `/booking/[slug]` и `/admin/schedule`).

## 2. Типографика, темы и семантические цвета дней недели (`app/globals.css`, `shared/`)
- **Базовый размер шрифта:** в `app/globals.css` задаём комфортный мобильный базовый кегль (`html { font-size: 17px; }` на мобильных и `16px` на `md+` / или единый `16.5px`–`17px` в `@layer base`) и избегаем микротекста `< 12px` в ключевых подписях карточек.
- **Светлая и тёмная тема:**
  - `shared/components/providers/index.tsx`: оборачиваем приложение в `<ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>` из `next-themes`.
  - `app/layout.tsx`: добавляем `suppressHydrationWarning` на `<html>` и адаптивный `themeColor` в `viewport` (массив `media: '(prefers-color-scheme: light)'` и `dark`).
  - `shared/components/theme-toggle.tsx`: компактный клиентский переключатель темы (`Sun` / `Moon` для `Header` и 3-позиционный `Светлая / Тёмная / Системная` для `/admin/profile`).
- **Семантические цвета дней недели (1=Пн .. 7=Вс):**
  - В `app/globals.css` определяем CSS-переменные `--day-1` .. `--day-7` (цвет текста/акцента) и `--day-1-bg` .. `--day-7-bg` (мягкий фон бейджа/индикатора) в `:root` (светлая тема) и `.dark` (тёмная тема), и мапим их в `@theme inline` (`--color-day-1` .. `--color-day-7`, `--color-day-1-bg` .. `--color-day-7-bg`).
  - В `shared/lib/weekday-colors.ts`: детерминированный хелпер `getWeekdayColorClasses(dayOfWeek: number)` возвращающий исключительно семантические классы (`bg-day-1-bg text-day-1`, `bg-day-1` и т.д.) — без хардкода hex и палитровых классов Tailwind.

## 3. PWA-интерактивность (`shared/ui/drawer.tsx`, `shared/components/`, `AdminShell`)
- **Круговой Pull-to-Refresh (`app/admin/_components/admin-shell.tsx`):**
  - Заменяем текстовый индикатор на компактный круглый контейнер (`size-9 rounded-full border border-border bg-card shadow-sm`) с иконкой `RefreshCw` / `Loader2`:
    - при потягивании (`pullDistance > 0`) плавно масштабируется/появляется и поворачивается пропорционально `pullDistance` (`rotate(${progress * 270}deg)`);
    - при достижении порога (`pullDistance >= 64`) меняет акцент на `text-primary`;
    - при отпускании (`refreshing === true`) вращается бесконечно (`animate-spin`).
- **Закрытие `Drawer` по свайпу вниз (`shared/ui/drawer.tsx`):**
  - `Drawer` передаёт коллбэк закрытия через внутренний React Context (`DrawerGestureContext`) в `DrawerContent`.
  - В `DrawerContent` (на мобильной раскладке `< 640px`) отслеживаем `touchstart`/`touchmove`/`touchend` по зоне ручки/шапки (или по телу при `scrollTop === 0`): при `deltaY > 0` сдвигаем панель `translateY(${dragY}px)` без анимации, при отпускании с `dragY >= 80` (или быстрым свайпом) вызываем `onOpenChange(false)`, иначе плавно возвращаем в `0`.
- **`SwipeableRow` (`shared/components/swipeable-row.tsx`):**
  - Обёртка над карточкой списка с `overflow-hidden`:
    - Свайп вправо (`deltaX > 0`, до `~88px`) плавно сдвигает карточку вправо и открывает слева красную кнопку действия (`bg-destructive text-destructive-foreground`, иконка `Trash2` или `XCircle` + короткая подпись «Отменить» / «Удалить»).
    - Горизонтальный жест блокирует случайный клик и вертикальный скролл (только когда `|deltaX| > |deltaY|`); вертикальный скролл не перехватывается.
    - Тап по карточке при открытом свайпе сначала закрывает свайп; тап в обычном состоянии вызывает `onOpen` (открывает `Drawer`).
- **`ConfirmActionDialog` (`shared/components/confirm-action-dialog.tsx`):**
  - Обёртка над `AlertDialog` из `@/shared/ui`: заголовок, описание (например, с именем клиента и временем записи), кнопка «Назад» (`AlertDialogCancel`) и деструктивная кнопка «Отменить запись» / «Удалить» (`AlertDialogAction`).
- **`HeaderTabs` (`app/admin/_components/header-tabs.tsx`):**
  - Единый сегментированный компонент для меню и фильтров внутри `<Header>`:
    - Принимает `items: { key: string; href: string; label: string; isActive: boolean; badge?: number; scroll?: boolean }[]` и `ariaLabel`.
    - Если `items.length <= 1` — возвращает `null` (не рендерится).
    - Если `items.length >= 2` — рендерит `grid auto-cols-fr grid-flow-col gap-1 rounded-lg bg-muted p-1`, активный пункт стилизован `bg-primary text-primary-foreground shadow-xs`, опциональный `Badge` счётчика наследует контраст активного пункта.
- **Нижнее позиционирование кнопок (`mt-auto`):**
  - Все разделы админки используют flex-колонку `min-h-[calc(100svh-5rem-env(safe-area-inset-bottom))] flex-col` + `<ContentWrapper className="flex flex-1 flex-col">`, а секции виджетов — `flex flex-1 flex-col`.
  - Кнопки «Сохранить», «Добавить отгул», «Добавить локацию», «Быстрая запись» выносятся в нижний футер секции с `mt-auto pt-4` (на всю ширину `w-full` или `grid-cols-2` для пары «Отменить / Сохранить»), благодаря чему при пустом списке они всегда прижаты к нижней границе рабочей области.
  - В `shared/components/form.tsx` добавляем опциональный `className` на `<form>` и `stickySubmit?: boolean` (добавляющий `mt-auto` перед кнопкой submit).

## 4. Обновление доменов админки (FDA)
- **`app/admin/schedule/`:**
  - `CompactBookingRow` — минималистичная карточка без `DropdownMenu`, обёрнутая в `SwipeableRow` (тап → `BookingDrawer`, свайп вправо → «Отменить» → `ConfirmActionDialog`).
  - Заголовки дней в `ScheduleList` получают цветовой индикатор дня недели (`getWeekdayColorClasses`).
  - Кнопка «Быстрая запись» открывает `QuickBookingDrawer` (`_components/quick-booking-drawer.tsx`): выбор локации (если > 1), мультивыбор услуг, выбор даты (30 дней) + свободных слотов (`getAdminAvailableSlotsAction`), контакты клиента (`clientName`, `clientPhone`, `clientComment`) → `createQuickBookingAction` (в `_actions/quick-booking.actions.ts`, транзакция `sql.begin` + `FOR UPDATE`, статус `'confirmed'`, `updateTag('public-booking-slots')`, `revalidatePath('/admin/schedule')`).
- **`app/admin/requests/`:**
  - Минималистичная строка заявки (`RequestCompactRow` в `SwipeableRow` без `DropdownMenu`): время/дата, клиент, услуги, сумма, статус.
  - Тап по карточке открывает `RequestDrawer` с полной информацией (`BookingQuickView` / `BookingCard` детали) и кнопками «Отклонить» (через `ConfirmActionDialog`) и «Подтвердить» (`variant="default"`).
  - Свайп вправо на карточке открывает кнопку «Отклонить» → `ConfirmActionDialog`.
- **`app/admin/working-hours/`:**
  - `WeekDayRow` — минималистичная строка: цветовой маркер дня недели, название дня, интервал (`09:00–18:00` или `Выходной`, мелкая пометка обеда если есть) и **только `Switch`** рабочий/выходной.
  - Тап по строке (для рабочего дня) открывает `WorkDayDrawer` (`_components/work-day-drawer.tsx`) для редактирования начала/конца дня и обеденного перерыва.
  - `TimeOffList` — минималистичные строки без `DropdownMenu` внутри `SwipeableRow`: тап открывает `TimeOffDetailDrawer`, свайп вправо показывает «Удалить» → `ConfirmActionDialog`.
- **`app/admin/profile/`:**
  - Разделяем на общий `app/admin/profile/layout.tsx` (с `<Header title="Настройки"><ProfileNav /></Header>` на базе `HeaderTabs`: «Профиль» → `/admin/profile`, «Локации» → `/admin/profile/locations`) и два подмаршрута:
    - `app/admin/profile/page.tsx`: `ProfileSummary`, компактный переключатель темы (Светлая / Тёмная / Системная) и `ProfileFormWidget` с кнопкой «Сохранить профиль» внизу (`mt-auto`).
    - `app/admin/profile/locations/page.tsx`: `ProfileLocationsWidget` с минималистичным `LocationList` (без `DropdownMenu`, внутри `SwipeableRow`, тап → `LocationDrawer`, свайп вправо → «Удалить» → `ConfirmActionDialog`) и кнопкой «Добавить локацию» внизу (`mt-auto`, `w-full`).

## 5. Обновление `AGENTS.md` и `openspec/config.yaml`
В `AGENTS.md` (раздел 7) и `openspec/config.yaml` обновляем паттерн действий в списках: вместо `DropdownMenu` закрепляем стандарт `SwipeableRow` (свайп вправо → отмена/удаление + `AlertDialog`) + тап по минималистичной карточке → свайпаемый `Drawer`.
