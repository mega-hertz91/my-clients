import { z } from "zod";
import { UUID, minutesSchema } from "../common.type";

/**
 * ===========================================================================================
 * Основные роли пользователей в системе (админ и мастер)
 * ===========================================================================================
 */
export const USER_ROLES = ["admin", "master"] as const;
export type UserRole = (typeof USER_ROLES)[number];

/**
 * ===========================================================================================
 * Основной тип, который соответствует схеме в БД, таблица users
 * ===========================================================================================
 */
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

/**
 * ===========================================================================================
 * Тип для создания нового пользователя (админа или мастера)
 * ===========================================================================================
 */
export type CreateUserInput = Omit<User, "id" | "createdAt" | "updatedAt"> & {
  passwordHash: string; // Plain text password for new user
};

/**
 * ===========================================================================================
 * Тип для обновления существующего пользователя (админа или мастера)
 * ===========================================================================================
 */
export type UpdateUserInput = Partial<
  Omit<User, "id" | "createdAt" | "updatedAt">
> & {
  id: UUID; // ID пользователя для обновления
  passwordHash?: string; // Plain text password for updating user (optional)
};

/**
 * ===========================================================================================
 * Тип для аутентификации пользователя (логин и пароль)
 * ===========================================================================================
 */
export type UserAuthData = Pick<User, "id" | "role" | "email" | "username" | "avatarUrl"> & {
  passwordHash: string;
};

/**
 * ===========================================================================================
 * Тип для JWT токена пользователя (используется в NextAuth)
 * ===========================================================================================
 */
export type UserJWT = Omit<UserAuthData, "passwordHash" | "email"> & {};

/**
 * ===========================================================================================
 * Схема валидации для расписания мастера (JSONB в PostgreSQL)
 * ===========================================================================================
 */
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

/**
 * ===========================================================================================
 * Схема валидации для создания или обновления профиля мастера
 * ===========================================================================================
 */
export const upsertMasterSchema = z.object({
  fullName: z.string().min(2, "Введите имя мастера").max(100),
  email: z.string().email("Некорректный email"),
  phone: z.string().max(20).nullable().optional(),
  avatarUrl: z.string().url().nullable().optional(),
  bio: z.string().max(500).nullable().optional(),
  slug: z
    .string()
    .min(2)
    .max(50)
    .regex(/^[a-z0-9-]+$/, "Только латиница, цифры и дефис"),
  slotStepMinutes: z.number().int().min(5).max(120).default(30),
  bufferMinutes: z.number().int().min(0).max(60).default(0),
  schedule: masterScheduleSchema,
  isActive: z.boolean().default(true),
});

export type UpsertMasterInput = z.infer<typeof upsertMasterSchema>;

/**
 * ===========================================================================================
 * Схема валидации для регистрации нового пользователя (админа или мастера)
 * ===========================================================================================
 */
export const signUpSchema = z
  .object({
    username: z
      .string("Имя пользователя должно быть от 3 до 30 символов")
      .min(3)
      .max(30)
      .meta({
        label: "Имя пользователя или email",
        placeholder: "Введите имя пользователя",
        type: "text",
      }),
    password: z.string().min(8, "Пароль должен быть не менее 8 символов").meta({
      label: "Пароль",
      placeholder: "********",
      type: "password",
    }),
    confirmPassword: z
      .string()
      .min(8, "Пароль должен быть не менее 8 символов")
      .meta({
        label: "Подтвердите пароль",
        placeholder: "********",
        type: "password",
      }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Пароли должны совпадать",
  });

export type SignUpInput = z.infer<typeof signUpSchema>;

/**
 * ===========================================================================================
 * Схема входа в систему (логин и пароль)
 * ===========================================================================================
 */
export const signInSchema = z.object({
  login: z
    .string()
    .min(3, "Имя пользователя должно быть от 3 до 30 символов")
    .meta({
      label: "Имя пользователя или email",
      placeholder: "Введите имя пользователя или email",
      type: "text",
    }),
  password: z.string().min(5, "Пароль должен быть не менее 5 символов").meta({
    label: "Пароль",
    placeholder: "********",
    type: "password",
  }), // TODO: add password complexity validation
});

export type SignInInput = z.infer<typeof signInSchema>;

/**
 * ===========================================================================================
 * Схема сброса пароля (ввод email для отправки ссылки на сброс)
 * ===========================================================================================
 */
export const resetPasswordSchema = z.object({
  email: z.email("Некорректный email").meta({
    label: "Email",
    placeholder: "Введите ваш email",
    type: "email",
  }),
});

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
