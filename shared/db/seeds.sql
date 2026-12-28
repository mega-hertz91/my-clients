DO $$
DECLARE
    v_user_id UUID := '53b3cbbf-9efc-4313-ba35-27fb68da3de5';
    v_loc_id  UUID := '890b1ab7-cbe8-4704-ae40-5a3f5ebf4009';
    v_srv1_id UUID := '4e19cb77-056f-4cc3-8b38-45f97274f234';
    v_srv2_id UUID := 'de05f538-6daf-4b6d-a449-fe07064b4127';
    v_srv3_id UUID := '7f2c9a11-4b3e-4d8a-9c52-1a84b6e3d003';
    v_srv4_id UUID := '8b4d1c22-5e6f-4a9b-8d63-2b95c7f4e004';
    v_srv5_id UUID := '9c5e2d33-6f7a-4b0c-9e74-3ca6d805f005';
    v_srv6_id UUID := 'ad6f3e44-708b-4c1d-af85-4db7e9160006';
    v_srv7_id UUID := 'be704f55-819c-4d2e-b096-5ec8fa271007';
    v_srv8_id UUID := 'cf815066-92ad-4e3f-81a7-6fd90b382008';
    v_srv9_id UUID := 'd0926177-a3be-4f40-92b8-70ea1c493009';

    v_schedule JSONB := '[
        {"dayOfWeek": 1, "isWorking": true, "startMinutes": 540, "endMinutes": 1080, "breakStartMinutes": 780, "breakEndMinutes": 840},
        {"dayOfWeek": 2, "isWorking": true, "startMinutes": 540, "endMinutes": 1080, "breakStartMinutes": 780, "breakEndMinutes": 840},
        {"dayOfWeek": 3, "isWorking": true, "startMinutes": 540, "endMinutes": 1080, "breakStartMinutes": 780, "breakEndMinutes": 840},
        {"dayOfWeek": 4, "isWorking": true, "startMinutes": 540, "endMinutes": 1080, "breakStartMinutes": 780, "breakEndMinutes": 840},
        {"dayOfWeek": 5, "isWorking": true, "startMinutes": 540, "endMinutes": 1020, "breakStartMinutes": 780, "breakEndMinutes": 840},
        {"dayOfWeek": 6, "isWorking": false, "startMinutes": 600, "endMinutes": 960, "breakStartMinutes": null, "breakEndMinutes": null},
        {"dayOfWeek": 7, "isWorking": false, "startMinutes": 600, "endMinutes": 960, "breakStartMinutes": null, "breakEndMinutes": null}
    ]'::jsonb;

    v_clients TEXT[] := ARRAY[
        'Дмитрий Волков', 'Сергей Морозов', 'Андрей Соколов', 'Иван Новиков',
        'Максим Попов', 'Егор Лебедев', 'Кирилл Козлов', 'Роман Павлов',
        'Артём Семёнов', 'Никита Голубев', 'Павел Виноградов', 'Олег Богданов',
        'Владимир Воробьёв', 'Антон Фёдоров', 'Михаил Михайлов', 'Денис Белов',
        'Илья Тарасов', 'Тимур Беляев', 'Константин Комаров', 'Виктор Орлов'
    ];
    v_comments TEXT[] := ARRAY[
        'Как в прошлый раз',
        'Чуть короче по бокам',
        'Можно без укладки',
        'Успею ровно к началу',
        'Нужен фейд',
        NULL, NULL, NULL
    ];

    v_day_offset INT := 0;
    v_working_days_created INT := 0;
    v_target_days INT := 4;
    v_date DATE;
    v_dow INT;
    v_day_cfg JSONB;
    v_is_working BOOLEAN;
    v_work_start INT;
    v_work_end INT;
    v_break_start INT;
    v_break_end INT;

    v_cursor_min INT;
    v_bookings_target INT;
    v_bookings_created INT;
    v_booking_idx INT := 0;
    v_slot_end INT;
    v_gap_min INT;
    v_service_choice INT;
    v_duration INT;
    v_price INT;
    v_services_json JSONB;
    v_client_name TEXT;
    v_client_phone TEXT;
    v_client_email TEXT;
    v_client_comment TEXT;
    v_status TEXT;
BEGIN
    -- 1. Тестовый пользователь (идемпотентно обновляем)
    -- Пароль: '12345678' (bcrypt)
    INSERT INTO users (
        id, role, username, email, password_hash, full_name, phone, slug, bio,
        schedule, slot_step_minutes, buffer_minutes, is_active
    ) VALUES (
        v_user_id,
        'master',
        'master_dev',
        'master@example.com',
        '$2b$10$19Y7aud730hYMDMcZQxDDuoS8vWOM/FC7b8VsE1U6Yxx4EA6oCvl2',
        'Алексей Смирнов',
        '+79990001122',
        'alexey-smirnov',
        'Мужские стрижки и оформление бороды. Работаю по предварительной записи.',
        v_schedule,
        30,
        0,
        TRUE
    ) ON CONFLICT (id) DO UPDATE SET
        role = EXCLUDED.role,
        username = EXCLUDED.username,
        email = EXCLUDED.email,
        full_name = EXCLUDED.full_name,
        phone = EXCLUDED.phone,
        slug = EXCLUDED.slug,
        bio = EXCLUDED.bio,
        schedule = EXCLUDED.schedule,
        slot_step_minutes = EXCLUDED.slot_step_minutes,
        buffer_minutes = EXCLUDED.buffer_minutes,
        is_active = EXCLUDED.is_active;

    -- 2. Локация
    INSERT INTO locations (id, user_id, title, address, description, timezone, is_active)
    VALUES (
        v_loc_id,
        v_user_id,
        'Студия на Пушкинской',
        'г. Ижевск, ул. Пушкинская, 200',
        'Вход со двора, бесплатная парковка для клиентов.',
        'Europe/Samara',
        TRUE
    ) ON CONFLICT (id) DO UPDATE SET
        title = EXCLUDED.title,
        address = EXCLUDED.address,
        description = EXCLUDED.description,
        timezone = EXCLUDED.timezone,
        is_active = EXCLUDED.is_active;

    -- 3. Услуги (9 позиций для проверки прокрутки списка на мобильном экране)
    DELETE FROM services
    WHERE user_id = v_user_id
      AND id NOT IN (v_srv1_id, v_srv2_id, v_srv3_id, v_srv4_id, v_srv5_id, v_srv6_id, v_srv7_id, v_srv8_id, v_srv9_id);

    INSERT INTO services (id, user_id, title, description, price, duration_minutes, sort_order, is_active)
    VALUES
        (v_srv1_id, v_user_id, 'Мужская стрижка', 'Мытьё головы, стрижка и укладка.', 1500, 60, 1, TRUE),
        (v_srv2_id, v_user_id, 'Оформление бороды', 'Моделирование и контур бороды.', 900, 30, 2, TRUE),
        (v_srv3_id, v_user_id, 'Стрижка + борода', 'Комплексный уход: стрижка, моделирование бороды и укладка.', 2200, 90, 3, TRUE),
        (v_srv4_id, v_user_id, 'Стрижка машинкой (1–2 насадки)', 'Быстрая и аккуратная стрижка под насадку с окантовкой.', 800, 30, 4, TRUE),
        (v_srv5_id, v_user_id, 'Детская стрижка (до 12 лет)', 'Комфортная стрижка с учётом структуры волос.', 1100, 45, 5, TRUE),
        (v_srv6_id, v_user_id, 'Королевское бритьё', 'Распаривание горячим полотенцем, бритьё опасной бритвой и уход.', 1300, 45, 6, TRUE),
        (v_srv7_id, v_user_id, 'Камуфляж седины', 'Тонирование волос или бороды с естественным оттенком.', 1200, 30, 7, TRUE),
        (v_srv8_id, v_user_id, 'Укладка и стайлинг', 'Мытьё головы и профессиональная укладка к мероприятию.', 600, 20, 8, TRUE),
        (v_srv9_id, v_user_id, 'Удаление волос воском', 'Деликатная коррекция зон лица (нос, уши, межбровье).', 500, 15, 9, TRUE)
    ON CONFLICT (id) DO UPDATE SET
        title = EXCLUDED.title,
        description = EXCLUDED.description,
        price = EXCLUDED.price,
        duration_minutes = EXCLUDED.duration_minutes,
        sort_order = EXCLUDED.sort_order,
        is_active = EXCLUDED.is_active;

    -- 4. Очищаем старые тестовые отгулы и бронирования мастера для чистого повторного запуска
    DELETE FROM time_offs WHERE user_id = v_user_id;
    DELETE FROM bookings WHERE user_id_snapshot = v_user_id;

    -- 5. Добавляем примеры отгулов за пределами ближайших 4 рабочих дней
    INSERT INTO time_offs (user_id, start_date, end_date, is_full_day, start_minutes, end_minutes, reason)
    VALUES
        (v_user_id, CURRENT_DATE + 8, CURRENT_DATE + 8, FALSE, 720, 960, 'Посещение врача'),
        (v_user_id, CURRENT_DATE + 14, CURRENT_DATE + 16, TRUE, NULL, NULL, 'Короткий отпуск');

    -- 6. Генерируем реалистичные записи на ближайшие 4 РАБОЧИХ дня
    --    по 4-5 непересекающихся записей в день, строго в пределах расписания и без попадания на обед
    WHILE v_working_days_created < v_target_days AND v_day_offset < 14 LOOP
        v_date := CURRENT_DATE + v_day_offset;
        v_dow := EXTRACT(ISODOW FROM v_date)::int; -- 1 (Пн) .. 7 (Вс)

        SELECT elem
        INTO v_day_cfg
        FROM jsonb_array_elements(v_schedule) AS elem
        WHERE (elem->>'dayOfWeek')::int = v_dow
        LIMIT 1;

        v_is_working := COALESCE((v_day_cfg->>'isWorking')::boolean, FALSE);

        IF v_is_working THEN
            v_work_start  := (v_day_cfg->>'startMinutes')::int;
            v_work_end    := (v_day_cfg->>'endMinutes')::int;
            v_break_start := (v_day_cfg->>'breakStartMinutes')::int;
            v_break_end   := (v_day_cfg->>'breakEndMinutes')::int;

            -- Чередуем 4 и 5 записей на день
            v_bookings_target := CASE WHEN v_working_days_created % 2 = 0 THEN 5 ELSE 4 END;
            v_bookings_created := 0;
            v_cursor_min := v_work_start;

            WHILE v_bookings_created < v_bookings_target LOOP
                -- Чередуем варианты услуг: стрижка (60м), борода (30м), комплекс (90м)
                v_service_choice := (v_booking_idx % 3);
                IF v_service_choice = 0 THEN
                    v_duration := 60;
                    v_price := 1500;
                    v_services_json := jsonb_build_array(
                        jsonb_build_object(
                            'id', v_srv1_id,
                            'title', 'Мужская стрижка',
                            'price', 1500,
                            'durationMinutes', 60
                        )
                    );
                ELSIF v_service_choice = 1 THEN
                    v_duration := 30;
                    v_price := 900;
                    v_services_json := jsonb_build_array(
                        jsonb_build_object(
                            'id', v_srv2_id,
                            'title', 'Оформление бороды',
                            'price', 900,
                            'durationMinutes', 30
                        )
                    );
                ELSE
                    v_duration := 90;
                    v_price := 2200;
                    v_services_json := jsonb_build_array(
                        jsonb_build_object(
                            'id', v_srv1_id,
                            'title', 'Мужская стрижка',
                            'price', 1500,
                            'durationMinutes', 60
                        ),
                        jsonb_build_object(
                            'id', v_srv2_id,
                            'title', 'Оформление бороды',
                            'price', 700,
                            'durationMinutes', 30
                        )
                    );
                END IF;

                v_slot_end := v_cursor_min + v_duration;

                -- Если слот задевает обед — переносим начало на конец обеда
                IF v_break_start IS NOT NULL AND v_break_end IS NOT NULL
                   AND v_cursor_min < v_break_end AND v_slot_end > v_break_start THEN
                    v_cursor_min := v_break_end;
                    v_slot_end := v_cursor_min + v_duration;
                END IF;

                -- Выходим, если слот не помещается в рабочий день
                EXIT WHEN v_slot_end > v_work_end;

                v_booking_idx := v_booking_idx + 1;
                v_client_name := v_clients[1 + ((v_booking_idx - 1) % array_length(v_clients, 1))];
                v_client_phone := '+7999' || LPAD((1000000 + v_booking_idx * 1379)::text, 7, '0');
                v_client_email := CASE WHEN v_booking_idx % 2 = 0 THEN 'client' || v_booking_idx || '@example.com' ELSE NULL END;
                v_client_comment := v_comments[1 + ((v_booking_idx - 1) % array_length(v_comments, 1))];

                -- Большинство записей подтверждено, пара — в статусе pending (для /admin/requests)
                v_status := CASE WHEN v_booking_idx IN (6, 13) THEN 'pending' ELSE 'confirmed' END;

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
                ) VALUES (
                    'BK-' || LPAD(v_booking_idx::text, 6, '0'),
                    v_status,
                    v_date,
                    v_cursor_min,
                    v_slot_end,
                    v_duration,
                    v_price,
                    v_user_id,
                    'Алексей Смирнов',
                    v_loc_id,
                    'Студия на Пушкинской',
                    'г. Ижевск, ул. Пушкинская, 200',
                    'Europe/Samara',
                    v_services_json,
                    v_client_name,
                    v_client_phone,
                    v_client_email,
                    v_client_comment,
                    NOW() - ((v_booking_idx * 2)::text || ' hours')::interval
                );

                v_bookings_created := v_bookings_created + 1;

                -- Сдвигаем курсор на конец записи + реалистичное окно (0 или 30 мин)
                v_gap_min := CASE WHEN v_bookings_created % 2 = 0 THEN 30 ELSE 0 END;
                v_cursor_min := v_slot_end + v_gap_min;
            END LOOP;

            v_working_days_created := v_working_days_created + 1;
        END IF;

        v_day_offset := v_day_offset + 1;
    END LOOP;

    ANALYZE users;
    ANALYZE locations;
    ANALYZE services;
    ANALYZE time_offs;
    ANALYZE bookings;
END $$;
