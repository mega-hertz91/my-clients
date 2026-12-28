-- Включаем расширение для генерации UUID (для PostgreSQL < 13; в 13+ gen_random_uuid() встроен)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. ПОЛЬЗОВАТЕЛИ (Админ и Мастера)
-- ============================================================================
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    role VARCHAR(20) NOT NULL DEFAULT 'master' CHECK (role IN ('admin', 'master')),
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    phone VARCHAR(25),
    avatar_url TEXT,
    bio VARCHAR(500),
    slug VARCHAR(50) NOT NULL UNIQUE,
    -- JSONB массив из 7 объектов WorkDaySchedule
    schedule JSONB NOT NULL DEFAULT '[]'::jsonb,
    slot_step_minutes INTEGER NOT NULL DEFAULT 30 CHECK (slot_step_minutes BETWEEN 5 AND 120),
    buffer_minutes INTEGER NOT NULL DEFAULT 0 CHECK (buffer_minutes BETWEEN 0 AND 60),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_slug ON users (slug) WHERE is_active = TRUE;
CREATE INDEX idx_users_role ON users (role) WHERE is_active = TRUE;

-- ============================================================================
-- 2. ЛОКАЦИИ (Привязаны к мастеру и часовому поясу)
-- ============================================================================
CREATE TABLE locations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(100) NOT NULL,
    address VARCHAR(255) NOT NULL,
    description VARCHAR(1000),
    timezone VARCHAR(64) NOT NULL DEFAULT 'Europe/Samara',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_locations_user_id ON locations (user_id) WHERE is_active = TRUE;

-- ============================================================================
-- 3. УСЛУГИ (Привязаны к мастеру)
-- ============================================================================
CREATE TABLE services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(120) NOT NULL,
    description VARCHAR(1000),
    price INTEGER NOT NULL CHECK (price >= 0),
    duration_minutes INTEGER NOT NULL CHECK (duration_minutes BETWEEN 5 AND 1440),
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_services_user_id ON services (user_id, sort_order) WHERE is_active = TRUE;

-- ============================================================================
-- 4. ЗАПИСИ / БРОНИРОВАНИЯ (Денормализованный временной слепок без FK)
-- ============================================================================
CREATE TABLE bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_code VARCHAR(16) NOT NULL UNIQUE,
    status VARCHAR(20) NOT NULL DEFAULT 'confirmed'
        CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled', 'no_show')),

    -- Дата и время в минутах от полуночи (0 - 1439)
    booking_date DATE NOT NULL,
    start_minutes INTEGER NOT NULL CHECK (start_minutes BETWEEN 0 AND 1439),
    end_minutes INTEGER NOT NULL CHECK (end_minutes BETWEEN 1 AND 1440 AND end_minutes > start_minutes),
    total_duration_minutes INTEGER NOT NULL CHECK (total_duration_minutes > 0),
    total_price INTEGER NOT NULL CHECK (total_price >= 0),

    -- Слепок мастера (без FOREIGN KEY для сохранности истории)
    user_id_snapshot UUID NOT NULL,
    user_name_snapshot VARCHAR(100) NOT NULL,

    -- Слепок локации (без FOREIGN KEY)
    location_id_snapshot UUID NOT NULL,
    location_title_snapshot VARCHAR(100) NOT NULL,
    location_address_snapshot VARCHAR(255) NOT NULL,
    location_timezone_snapshot VARCHAR(64) NOT NULL,

    -- Слепок массива выбранных услуг: BookedServiceSnapshot[]
    services_snapshot JSONB NOT NULL,

    -- Данные клиента
    client_name VARCHAR(100) NOT NULL,
    client_phone VARCHAR(25) NOT NULL,
    client_email VARCHAR(255),
    client_comment VARCHAR(500),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Главный индекс для мгновенного поиска занятых слотов мастера на конкретную дату
CREATE INDEX idx_bookings_master_date_active
    ON bookings (user_id_snapshot, booking_date)
    WHERE status NOT IN ('cancelled', 'no_show');

-- Индекс для поиска записи клиентом по коду или телефону
CREATE INDEX idx_bookings_client_phone ON bookings (client_phone);
CREATE INDEX idx_bookings_booking_code ON bookings (booking_code);

-- Автоматическое обновление updated_at при изменении записи
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_bookings_updated_at
    BEFORE UPDATE ON bookings
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();

-- ============================================================================
-- 5. ОТГУЛЫ / ИСКЛЮЧЕНИЯ ГРАФИКА (Перекрывают базовое расписание и обеды)
-- ============================================================================
CREATE TABLE time_offs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    is_full_day BOOLEAN NOT NULL DEFAULT TRUE,
    -- Используется только когда is_full_day = FALSE (один день, минуты от полуночи)
    start_minutes INTEGER CHECK (start_minutes BETWEEN 0 AND 1439),
    end_minutes INTEGER CHECK (end_minutes BETWEEN 1 AND 1440),
    reason VARCHAR(255),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_time_offs_date_range CHECK (end_date >= start_date),
    CONSTRAINT chk_time_offs_time_mode CHECK (
        (is_full_day = TRUE AND start_minutes IS NULL AND end_minutes IS NULL)
        OR (
            is_full_day = FALSE
            AND start_date = end_date
            AND start_minutes IS NOT NULL
            AND end_minutes IS NOT NULL
            AND end_minutes > start_minutes
        )
    )
);

CREATE INDEX idx_time_offs_user_dates
    ON time_offs (user_id, start_date, end_date);
