# Profile Specification

## Purpose
Определяет просмотр и редактирование личных данных мастера/администратора, выбор темы оформления, параметры генерации слотов (`slot_step_minutes`, `buffer_minutes`) и управление локациями в разделе настроек `/admin/profile` и `/admin/profile/locations`.

## Requirements

### Requirement: Разделение настроек профиля на вкладки «Профиль» и «Локации»
Система SHALL предоставлять общий layout `app/admin/profile/layout.tsx` с заголовком «Настройки» и навигацией `ProfileNav` на базе `HeaderTabs` из двух вкладок: «Профиль» (`/admin/profile`) и «Локации» (`/admin/profile/locations`), с активным выделением `bg-primary text-primary-foreground`.

#### Scenario: Переключение между профилем и локациями
- **WHEN** авторизованный пользователь находится на `/admin/profile` и нажимает вкладку «Локации»
- **THEN** открывается маршрут `/admin/profile/locations` с сохранением общего заголовка и активным выделением вкладки «Локации»

### Requirement: Загрузка профиля текущего пользователя
Система SHALL загружать профиль авторизованного пользователя через `getProfileAction` из репозитория `getUserById` (исключая `password_hash` и `schedule`) и валидировать полученную строку через `userProfileSchema`.

#### Scenario: Успешная загрузка страницы профиля
- **WHEN** авторизованный пользователь открывает `/admin/profile`
- **THEN** серверный компонент вызывает `getProfileAction`, получает валидированный объект `Profile`
- **AND** отображает сводку `ProfileSummary` (со ссылкой на `/booking/[slug]`), выбор темы `ThemeSelector` и форму редактирования `ProfileFormWidget`

#### Scenario: Попытка загрузки профиля без авторизации
- **WHEN** `getProfileAction` вызывается при отсутствии текущей сессии
- **THEN** экшен SHALL вернуть `{ success: false, error: 'Необходимо авторизоваться' }`

### Requirement: Выбор темы оформления в настройках профиля
Система SHALL предоставлять на странице `/admin/profile` компактный переключатель темы оформления («Светлая», «Тёмная», «Системная»), синхронизированный с `next-themes`, а кнопка «Сохранить профиль» (`mt-auto`) SHALL отображаться ТОЛЬКО после внесения изменений в поля формы.

#### Scenario: Смена темы в профиле
- **WHEN** пользователь выбирает тему «Тёмная», «Светлая» или «Системная» в настройках профиля
- **THEN** тема всего приложения немедленно переключается и сохраняется в локальном хранилище браузера

### Requirement: Редактирование и сохранение профиля
Система SHALL позволять авторизованному пользователю обновлять редактируемые поля профиля (`fullName`, `username`, `email`, `phone`, `slug`, `avatarUrl`, `bio`, `slotStepMinutes`, `bufferMinutes`) через `updateProfileAction` с валидацией по `updateProfileSchema`.

#### Scenario: Успешное обновление профиля
- **WHEN** авторизованный пользователь отправляет валидные данные формы профиля
- **THEN** `updateProfileAction` обновляет запись текущего пользователя через `updateUserProfile`, инвалидирует `/admin/profile`, `public-booking-master` и `public-booking-slots`
- **AND** `ProfileFormWidget` обновляет локальное состояние сводки `ProfileSummary` и показывает уведомление `toast.success`

#### Scenario: Конфликт уникальности `username`, `email` или `slug`
- **WHEN** PostgreSQL возвращает ошибку уникального ограничения (`code = '23505'`) для `username`, `email` или `slug`
- **THEN** `updateProfileAction` SHALL вернуть `success: false` с понятным сообщением и соответствующим ключом в `fieldErrors`

### Requirement: Управление локациями мастера в профиле
Система SHALL отображать локации на маршруте `/admin/profile/locations` минималистичными карточками `LocationList` без `DropdownMenu` внутри `SwipeableRow`: тап по карточке открывает свайпаемый `LocationDrawer` для просмотра, редактирования и переключения активности (`Switch`), свайп вправо показывает кнопку «Удалить» с обязательным подтверждением в `ConfirmActionDialog` (`AlertDialog`), а кнопка «Добавить локацию» SHALL располагаться внизу секции с `mt-auto`.

#### Scenario: Редактирование и переключение активности локации через `LocationDrawer`
- **WHEN** пользователь нажимает на карточку локации в `/admin/profile/locations`
- **THEN** открывается `LocationDrawer` с заполненными полями локации и переключателем `isActive`
- **AND** после сохранения вызывается `updateLocationAction`, инвалидируются `/admin/profile`, `/admin/profile/locations`, `public-booking-master` и `public-booking-slots` и показывается `toast.success`

#### Scenario: Удаление локации через свайп вправо с подтверждением в `AlertDialog`
- **WHEN** пользователь свайпает вправо по карточке локации, нажимает «Удалить» и подтверждает в `ConfirmActionDialog`
- **THEN** вызывается `deleteLocationAction`, локация удаляется из списка и показывается `toast.success`

#### Scenario: Создание новой локации и пустое состояние
- **WHEN** пользователь открывает `/admin/profile/locations` (в том числе при отсутствии локаций) и нажимает нижнюю кнопку «Добавить локацию» (`mt-auto`)
- **THEN** открывается `LocationDrawer`; при валидных данных `createLocationAction` сохраняет локацию и показывает `toast.success`; при ошибках отображаются `FieldError` и `toast.error`
