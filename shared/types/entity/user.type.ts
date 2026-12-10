import { z } from 'zod';
import { UUID, minutesSchema } from '../common.type';

export const USER_ROLES = ['admin', 'master'] as const;
export type UserRole = (typeof USER_ROLES)[number];

/** Рабочий день в JSON-расписании мастера */
export const workDayScheduleSchema = z.object({
  /** День недели: 1 (Пн) - 7 (Вс) */
  dayOfWeek: z.number().int().min(1).max(7),
  /** Работает ли мастер в этот день */
  isWorking: z.boolean(),
  /** Начало рабочего дня (минуты от 00:00, например 540 = 09:00) */
  startMinutes: minutesSchema,
  /** Конец рабочего дня (минуты от 00:00, например 1080 = 18:00) */
  endMinutes: minutesSchema,
  /** Опциональный перерыв (обед) */
  breakStartMinutes: minutesSchema.nullable().default(null),
  breakEndMinutes: minutesSchema.nullable().default(null),
});

export type WorkDaySchedule = z.infer<typeof workDayScheduleSchema>;

/** Массив расписания на неделю (хранится в PostgreSQL как JSONB) */
export const masterScheduleSchema = z.array(workDayScheduleSchema).length(7);
export type MasterSchedule = z.infer<typeof masterScheduleSchema>;

/** Сущность пользователя (Админ или Мастер) */
export interface User {
  id: UUID;
  role: UserRole;
  email: string; // Unique email for login
  username: string | null; // Unique username for login (for admin, it can be null)
  fullName: string;
  phone: string | null;
  avatarUrl: string | null;
  /** Короткое описание / специализация мастера (например, "Топ-барбер, стаж 5 лет") */
  bio: string | null;
  /** Публичный слаг для прямой ссылки на запись к конкретному мастеру */
  slug: string;
  /** Расписание в JSONB (для админа может быть пустым массивом) */
  schedule: MasterSchedule;
  /** Шаг сетки слотов в минутах (например, 15, 30 или 60) */
  slotStepMinutes: number;
  /** Буферное время между записями на уборку/отдых в минутах */
  bufferMinutes: number;
  isActive: boolean;
}

export interface UserRecord extends User {
  createdAt: Date;
  updatedAt: Date;
  passwordHash: string;
}

export type UserAuthData = Pick<User, 'id' | 'role' | 'email' | 'username'> & {
  passwordHash: string;
};

export type UserJWT = Pick<User, 'id' | 'email'> & {
  name: string;
};

/** Схема создания/обновления профиля мастера */
export const upsertMasterSchema = z.object({
  fullName: z.string().min(2, 'Введите имя мастера').max(100),
  email: z.string().email('Некорректный email'),
  phone: z.string().max(20).nullable().optional(),
  avatarUrl: z.string().url().nullable().optional(),
  bio: z.string().max(500).nullable().optional(),
  slug: z.string().min(2).max(50).regex(/^[a-z0-9-]+$/, 'Только латиница, цифры и дефис'),
  slotStepMinutes: z.number().int().min(5).max(120).default(30),
  bufferMinutes: z.number().int().min(0).max(60).default(0),
  schedule: masterScheduleSchema,
  isActive: z.boolean().default(true),
});

export type UpsertMasterInput = z.infer<typeof upsertMasterSchema>;
