# Profile Delta Spec

## ADDED Requirements

### Requirement: Разделение настроек профиля на вкладки «Профиль» и «Локации»
Система SHALL предоставлять общий layout `app/admin/profile/layout.tsx` с заголовком «Настройки» и навигацией `ProfileNav` на базе `HeaderTabs` из двух вкладок: «Профиль» (`/admin/profile`) и «Локации» (`/admin/profile/locations`), с активным выделением `bg-primary text-primary-foreground`.

#### Scenario: Переключение между профилем и локациями
- **WHEN** авторизованный пользователь находится на `/admin/profile` и нажимает вкладку «Локации»
- **THEN** открывается маршрут `/admin/profile/locations` с сохранением общего заголовка и активным выделением вкладки «Локации»

### Requirement: Выбор темы оформления в настройках профиля
Система SHALL предоставлять на странице `/admin/profile` компактный переключатель темы оформления («Светлая», «Тёмная», «Системная»), синхронизированный с `next-themes`, а кнопка «Сохранить профиль» SHALL располагаться внизу формы с `mt-auto`.

#### Scenario: Смена темы в профиле
- **WHEN** пользователь выбирает тему «Тёмная», «Светлая» или «Системная» в настройках профиля
- **THEN** тема всего приложения немедленно переключается и сохраняется в локальном хранилище браузера

## MODIFIED Requirements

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
