import { z } from "zod";
import { minutesSchema, UUIDSchema } from "../common.type";

/**
 * Основные роли пользователей в системе (админ и мастер)
 */
export const USER_ROLES = {
  admin: "admin",
  master: "master",
} as const;

const USER_ROLES_ARRAY = Object.values(USER_ROLES);

export type UserRole = keyof typeof USER_ROLES;

/**
 * Схема рабочего дня мастера (для расписания)
 */
export const userScheduleSchema = z.object({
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

export type UserSchedule = z.infer<typeof userScheduleSchema>;

/**
 * Общая схема коллекции User в БД (для валидации и типизации)
 */
export const userSchema = z.object({
  id: UUIDSchema,
  role: z.enum(USER_ROLES_ARRAY),
  email: z.email(),
  username: z.string().nullable(),
  fullName: z.string(),
  phone: z.string().nullable(),
  avatarUrl: z.string().nullable(),
  bio: z.string().nullable(),
  slug: z.string(),
  schedule: z.optional(userScheduleSchema.array().length(7)),
  slotStepMinutes: z.number().int().min(5).max(120),
  bufferMinutes: z.number().int().min(0).max(60),
  isActive: z.boolean(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type User = z.infer<typeof userSchema>;

/**
 * Публичный/профильный срез пользователя (колонки users без schedule, password_hash и updatedAt)
 */
export const userProfileSchema = userSchema.omit({
  schedule: true,
  updatedAt: true,
});

export type UserProfile = z.infer<typeof userProfileSchema>;

/**
 * Схема пользователя с графиком работы (полные безопасные колонки таблицы users)
 */
export const userWithScheduleSchema = userProfileSchema.extend({
  schedule: userScheduleSchema.array().length(7),
});

export type UserWithSchedule = z.infer<typeof userWithScheduleSchema>;

/**
 * Схема строки users при чтении/блокировке слотов и расписания
 */
export const userScheduleRowSchema = z.object({
  schedule: z.unknown(),
});

export const lockedUserBookingRowSchema = userSchema
  .pick({
    id: true,
    fullName: true,
    slotStepMinutes: true,
    bufferMinutes: true,
  })
  .extend({
    schedule: z.unknown(),
  });

export type LockedUserBookingRow = z.infer<typeof lockedUserBookingRowSchema>;

/**
 * Схема для создания нового пользователя (админа или мастера)
 */
export const userRecordSchema = userSchema.extend({
  passwordHash: z.string()
});

export type UserRecord = z.infer<typeof userRecordSchema>;

/**
 * Схема для обновления существующего пользователя
 */
export const userUpdateSchema = userSchema.omit({
  id: true,
  createdAt: true,
  isActive: true,
});

export type UserUpdate = z.infer<typeof userUpdateSchema>;

/**
 * Схема для аутентификации пользователя (логин и пароль)
 */
export const userAuthSchema = userRecordSchema.pick({
  id: true,
  role: true,
  email: true,
  username: true,
  avatarUrl: true,
  passwordHash: true,
})

export type UserAuth = z.infer<typeof userAuthSchema>;

/**
 * Схема для JWT токена пользователя (используется в NextAuth)
 */
export const userJWTSchema = userRecordSchema.pick({
  email: true,
  passwordHash: true,
});

export type UserJWT = z.infer<typeof userJWTSchema>;

/**
 * Схема валидации для регистрации нового пользователя (админа или мастера)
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
 * Схема входа в систему (логин и пароль)
 */
export const signInSchema = z.object({
  username: z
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
 * Схема сброса пароля (ввод email для отправки ссылки на сброс)
 */
export const resetPasswordSchema = z.object({
  email: z.email("Некорректный email").meta({
    label: "Email",
    placeholder: "Введите ваш email",
    type: "email",
  }),
});

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
