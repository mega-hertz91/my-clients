# Tasks: Mobile UX Polish, Themes & Quick Booking

## 1. Общие утилиты, токены, темы и базовые PWA-компоненты (`shared/`, `app/globals.css`)
- [x] Обновить `app/globals.css`: увеличить мобильный базовый шрифт и добавить семантические CSS-переменные цветов дней недели `--day-1`..`--day-7` и `--day-1-bg`..`--day-7-bg` для `:root` и `.dark` (с регистрацией в `@theme inline`)
- [x] Создать `shared/lib/weekday-colors.ts` (`getWeekdayColorClasses`) и вынести чистую логику слотов из `app/booking/[slug]/_types/slots.ts` в `shared/lib/slots.ts`
- [x] Подключить `ThemeProvider` (`next-themes`) в `shared/components/providers/index.tsx`, добавить `suppressHydrationWarning` и адаптивный `themeColor` в `app/layout.tsx`, создать `shared/components/theme-toggle.tsx`
- [x] Добавить жест закрытия свайпом вниз в `shared/ui/drawer.tsx`
- [x] Создать `shared/components/swipeable-row.tsx` (свайп вправо → кнопка отмены/удаления) и `shared/components/confirm-action-dialog.tsx` (подтверждение через `AlertDialog`)
- [x] Создать `app/admin/_components/header-tabs.tsx` (единый компонент вкладок/фильтров: при `items.length <= 1` скрывается, при `>= 2` ставит рядом с активным `primary`)
- [x] Обновить `shared/components/form.tsx`: поддержать `flex flex-1 flex-col` и `mt-auto` для кнопки отправки
- [x] Заменить текстовый pull-to-refresh в `app/admin/_components/admin-shell.tsx` на круговой спиннер, добавить переключатель темы в `app/admin/_components/template.tsx`

## 2. Репозиторий и Server Actions для «Быстрой записи»
- [x] Добавить `getUserForBookingById` (`{ lock }`) в `shared/db/repositories/users.repo.ts`
- [x] Создать `app/admin/schedule/_actions/quick-booking.actions.ts` (`getQuickBookingContextAction`, `getAdminAvailableSlotsAction`, `createQuickBookingAction` в транзакции `sql.begin` + `FOR UPDATE` со статусом `'confirmed'` и инвалидацией `public-booking-slots`)

## 3. Рефакторинг списков админки (минимализм, `Drawer`, свайп вправо, `AlertDialog`, без `DropdownMenu`)
- [x] `schedule`: обновить `CompactBookingRow` (убрать `DropdownMenu`, обернуть в `SwipeableRow`), добавить цвета дней недели в `ScheduleList`, вынести кнопку «Быстрая запись» вниз с `mt-auto`, подключить `ConfirmActionDialog` на отмену и реализовать `QuickBookingDrawer` в `ScheduleBoardWidget`
- [x] `requests`: перевести `BookingStatusFilter` на общий `HeaderTabs` (скрывается при ≤ 1 статусе), создать минималистичную `RequestRow` в `SwipeableRow` и `RequestDrawer`, убрать `DropdownMenu`, подключить `ConfirmActionDialog` на отклонение в `RequestsListClientWidget`
- [x] `working-hours`: перевести `WorkingHoursNav` на `HeaderTabs`, упростить `WeekDayRow` (цвета дней недели + только `Switch`), вынести редактирование часов/обеда в `WorkDayDrawer`; перевести `TimeOffList` на `SwipeableRow` + `TimeOffDetailDrawer` + `ConfirmActionDialog` и перенести кнопку «Добавить отгул» вниз с `mt-auto`
- [x] `profile`: создать `app/admin/profile/layout.tsx` с `ProfileNav` (`HeaderTabs`: «Профиль» / «Локации»), вынести локации на `app/admin/profile/locations/page.tsx` с `SwipeableRow` + `ConfirmActionDialog` и кнопкой «Добавить локацию» внизу (`mt-auto`); на `app/admin/profile/page.tsx` оставить профиль, выбор темы и кнопку «Сохранить профиль» внизу (`mt-auto`)

## 4. Обновление правил, верификация и синхронизация OpenSpec
- [x] Обновить раздел 7 в `AGENTS.md` и `openspec/config.yaml` (новый паттерн списков без `DropdownMenu`)
- [x] Проверить отсутствие `DropdownMenu` в списках админки, лимит ≤ 150 строк, `0` палитровых цветов, `0` сырого SQL в `app/`
- [x] Запустить `pnpm exec next typegen && pnpm exec tsc --noEmit && pnpm lint`
- [x] Перенести дельта-спеки в `openspec/specs/` (`ui-system`, `schedule`, `requests`, `working-hours`, `profile`) и переместить change в `openspec/changes/archive/`
