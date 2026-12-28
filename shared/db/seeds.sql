DO $$
DECLARE
    v_user_id UUID := '53b3cbbf-9efc-4313-ba35-27fb68da3de5';
    v_loc_id  UUID := '890b1ab7-cbe8-4704-ae40-5a3f5ebf4009';
    v_srv1_id UUID := '4e19cb77-056f-4cc3-8b38-45f97274f234';
    v_srv2_id UUID := 'de05f538-6daf-4b6d-a449-fe07064b4127';
BEGIN
    -- 1. Создаем тестового пользователя (мастера)
    -- Пароль в примере — заглушка, замените на реальный bcrypt/argon2 хеш вашего пароля (например, '123456')
    INSERT INTO users (
        id, role, username, email, password_hash, full_name, phone, slug, schedule
    ) VALUES (
        v_user_id,
        'master',
        'master_dev',
        'master@example.com',
        '$2b$10$19Y7aud730hYMDMcZQxDDuoS8vWOM/FC7b8VsE1U6Yxx4EA6oCvl2', -- хеш для '12345678' (bcrypt)
        'Алексей Смирнов',
        '+79990001122',
        'alexey-smirnov',
        '[
            {"dayOfWeek": 1, "isWorking": true, "startMinutes": 540, "endMinutes": 1080, "breakStartMinutes": 780, "breakEndMinutes": 840},
            {"dayOfWeek": 2, "isWorking": true, "startMinutes": 540, "endMinutes": 1080, "breakStartMinutes": 780, "breakEndMinutes": 840},
            {"dayOfWeek": 3, "isWorking": true, "startMinutes": 540, "endMinutes": 1080, "breakStartMinutes": 780, "breakEndMinutes": 840},
            {"dayOfWeek": 4, "isWorking": true, "startMinutes": 540, "endMinutes": 1080, "breakStartMinutes": 780, "breakEndMinutes": 840},
            {"dayOfWeek": 5, "isWorking": true, "startMinutes": 540, "endMinutes": 1020, "breakStartMinutes": 780, "breakEndMinutes": 840},
            {"dayOfWeek": 6, "isWorking": false, "startMinutes": 600, "endMinutes": 960, "breakStartMinutes": null, "breakEndMinutes": null},
            {"dayOfWeek": 7, "isWorking": false, "startMinutes": 600, "endMinutes": 960, "breakStartMinutes": null, "breakEndMinutes": null}
        ]'::jsonb
    ) ON CONFLICT (id) DO NOTHING;

    -- 2. Создаем локацию
    INSERT INTO locations (id, user_id, title, address, timezone)
    VALUES (
        v_loc_id,
        v_user_id,
        'Студия на Пушкинской',
        'г. Ижевск, ул. Пушкинская, 200',
        'Europe/Samara'
    ) ON CONFLICT (id) DO NOTHING;

    -- 3. Создаем 2 услуги
    INSERT INTO services (id, user_id, title, price, duration_minutes, sort_order)
    VALUES
        (v_srv1_id, v_user_id, 'Мужская стрижка', 1500, 60, 1),
        (v_srv2_id, v_user_id, 'Оформление бороды', 900, 30, 2)
    ON CONFLICT (id) DO NOTHING;

    -- 4. Генерируем 100 000 записей бронирований за ~1-2 секунды
    INSERT INTO bookings (
        booking_code,
        status,
        booking_date,
        start_minutes,
        end_minutes,
        total_duration_minutes,
        total_price,
        user_id_snapshot,
        user_name_snapshot,
        location_id_snapshot,
        location_title_snapshot,
        location_address_snapshot,
        location_timezone_snapshot,
        services_snapshot,
        client_name,
        client_phone,
        client_email,
        client_comment,
        created_at
    )
    SELECT
        -- Уникальный 12-символьный код: BK-000000001
        'BK-' || LPAD(gs::text, 9, '0') AS booking_code,

        -- Случайный статус из 5 возможных
        (ARRAY['pending', 'confirmed', 'completed', 'cancelled', 'no_show'])[1 + floor(random() * 5)::int] AS status,

        -- Дата в диапазоне +- 180 дней от текущей даты
        (CURRENT_DATE + ((floor(random() * 360) - 180)::int || ' days')::interval)::date AS booking_date,

        -- Начало слота с шагом 30 минут (с 09:00 [540] до 19:00)
        slot.start_min,
        slot.start_min + 60 AS end_minutes,
        60 AS total_duration_minutes,
        1500 AS total_price,

        -- Слепки мастера и локации
        v_user_id,
        'Алексей Смирнов',
        v_loc_id,
        'Студия на Пушкинской',
        'г. Ижевск, ул. Пушкинская, 200',
        'Europe/Samara',

        -- Слепок услуги в JSONB
        jsonb_build_array(
            jsonb_build_object(
                'id', v_srv1_id,
                'title', 'Мужская стрижка',
                'price', 1500,
                'durationMinutes', 60
            )
        ) AS services_snapshot,

        -- Данные клиента
        'Клиент #' || gs AS client_name,
        '+79' || LPAD((floor(random() * 1000000000))::bigint::text, 9, '0') AS client_phone,
        CASE WHEN random() > 0.3 THEN 'client' || gs || '@test.ru' ELSE NULL END AS client_email,
        CASE WHEN random() > 0.7 THEN 'Тестовый комментарий к записи #' || gs ELSE NULL END AS client_comment,

        -- Разбрасываем created_at за последний год для проверки сортировки по дате создания
        NOW() - (random() * interval '365 days') AS created_at
    FROM generate_series(1, 100000) AS gs
    CROSS JOIN LATERAL (
        SELECT (540 + floor(random() * 20)::int * 30) AS start_min
    ) AS slot;

    -- Обновляем статистику планировщика PostgreSQL после массовой вставки,
    -- чтобы индексы сразу начали работать максимально эффективно!
    ANALYZE users;
    ANALYZE locations;
    ANALYZE services;
    ANALYZE bookings;

    -- 5. Примеры отгулов (перекрытий базового графика)
    INSERT INTO time_offs (user_id, start_date, end_date, is_full_day, start_minutes, end_minutes, reason)
    VALUES
        (v_user_id, CURRENT_DATE + 3, CURRENT_DATE + 3, FALSE, 720, 960, 'Посещение врача'),
        (v_user_id, CURRENT_DATE + 10, CURRENT_DATE + 12, TRUE, NULL, NULL, 'Короткий отпуск');

    ANALYZE time_offs;
END $$;
