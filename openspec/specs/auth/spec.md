# Auth Specification

## Purpose
Определяет механизмы аутентификации мастеров и администраторов, ведение JWT-сессии через NextAuth v4, защиту маршрутов административной панели (`/admin/*`) и пользовательские потоки входа, регистрации, восстановления пароля и выхода.

## Requirements

### Requirement: Аутентификация по логину или email и паролю
Система SHALL предоставлять вход на странице `/auth/sign-in` через NextAuth `CredentialsProvider`, принимая `username` (логин или email) и `password`, проверяя ввод через `signInSchema` и сравнивая пароль с `users.password_hash` с помощью `bcrypt.compare`.

#### Scenario: Успешный вход в систему
- **WHEN** пользователь отправляет валидные `username` (или `email`) и `password`, соответствующие записи в таблице `users`
- **THEN** серверный экшен `signInAction` возвращает `success: true`, NextAuth создаёт JWT-сессию с полями `id`, `email`, `role`, `username`, `avatarUrl`
- **AND** клиентский виджет `SignInWidget` перенаправляет пользователя на `/admin` и обновляет состояние маршрутизатора

#### Scenario: Некорректный формат полей входа
- **WHEN** пользователь отправляет `username` короче 3 или длиннее 30 символов либо `password` короче 5 символов
- **THEN** `signInAction` SHALL вернуть `success: false` с ошибками по полям (`fieldErrors`) и сохранить введённое значение `username`
- **AND** запрос к NextAuth `signIn("credentials", ...)` НЕ выполняется

#### Scenario: Неверные учётные данные
- **WHEN** пользователь с таким `username`/`email` отсутствует в `users` или пароль не совпадает с `password_hash`
- **THEN** NextAuth `authorize` SHALL вернуть `null` (HTTP 401)
- **AND** `SignInWidget` возвращает ошибку авторизации в `fieldErrors.username`, сохраняя введённое значение `username`

### Requirement: JWT-сессия и дедуплицированное чтение текущего пользователя
Система MUST использовать стратегию сессий `jwt` в `authOptions` и предоставлять серверный хелпер `getCurrentUser()` в `shared/lib/session.ts` (только для серверного контекста), обёрнутый в `React.cache()`.

#### Scenario: Чтение текущего пользователя в серверных компонентах и Server Actions
- **WHEN** серверный компонент или Server Action вызывает `getCurrentUser()`
- **THEN** функция SHALL дождаться инициализации соединения (`connection()`), прочитать сессию через `getServerSession(authOptions)` и вернуть `session.user` либо `null`
- **AND** повторные вызовы в рамках одного серверного рендера дедуплицируются через `React.cache()`

### Requirement: Защита маршрутов административной панели
Система MUST защищать все маршруты `/admin/:path*` от неавторизованного доступа через middleware NextAuth (`proxy.ts`) с перенаправлением на страницу входа `/auth/sign-in`, а корень `/admin` SHALL перенаправлять авторизованного пользователя на `/admin/schedule`.

#### Scenario: Неавторизованный запрос к разделу админки
- **WHEN** неавторизованный пользователь открывает любой маршрут `/admin/*`
- **THEN** `proxy.ts` перенаправляет запрос на страницу входа `/auth/sign-in`

#### Scenario: Переход на корневой маршрут `/admin`
- **WHEN** авторизованный пользователь открывает `/admin`
- **THEN** страница `app/admin/page.tsx` выполняет серверный редирект на `/admin/schedule`

#### Scenario: Проверка сессии через `requireUser`
- **WHEN** серверный виджет или страница вызывает `requireUser()` при отсутствии активной сессии
- **THEN** хелпер MUST прервать рендер серверным редиректом на `/auth/sign-in`

### Requirement: Формы регистрации, восстановления пароля и выхода
Система SHALL предоставлять маршруты `/auth/sign-up`, `/auth/recovery` и серверный экшен `logout`.

#### Scenario: Валидация формы регистрации (`/auth/sign-up`)
- **WHEN** пользователь отправляет данные регистрации с `username` (3–30 символов), `password` (>= 8 символов) и совпадающим `confirmPassword`
- **THEN** `signUp` валидирует ввод по `signUpSchema` и возвращает `ActionFormState` (текущая реализация является валидационной заглушкой без записи в БД)
- **AND** при несовпадении паролей или нарушении длины возвращаются ошибки `fieldErrors`

#### Scenario: Валидация формы восстановления пароля (`/auth/recovery`)
- **WHEN** пользователь отправляет форму восстановления пароля с email
- **THEN** `recovery` валидирует email по `resetPasswordSchema` и возвращает `ActionFormState` (текущая реализация является валидационной заглушкой без отправки письма)

#### Scenario: Выход через серверный экшен `logout`
- **WHEN** вызывается `logout()` из `app/auth/_actions/logout.action.ts`
- **THEN** выполняется серверный редирект на `/auth/sign-in`
