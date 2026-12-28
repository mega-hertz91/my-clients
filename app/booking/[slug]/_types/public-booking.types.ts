import { z } from 'zod';
import {
  bookingSchema,
  locationSchema,
  serviceSchema,
  timeOffSchema,
  userScheduleSchema,
  userSchema,
  UUIDSchema,
} from '@/shared/types';

export const BOOKING_HORIZON_DAYS = 30;

export const publicMasterSchema = userSchema
  .pick({
    id: true,
    slug: true,
    fullName: true,
    phone: true,
    avatarUrl: true,
    bio: true,
    slotStepMinutes: true,
    bufferMinutes: true,
  })
  .extend({
    schedule: userScheduleSchema.array().length(7),
  });

export type PublicMasterProfile = z.infer<typeof publicMasterSchema>;

export const publicLocationSchema = locationSchema.pick({
  id: true,
  title: true,
  address: true,
  description: true,
  timezone: true,
});

export type PublicLocation = z.infer<typeof publicLocationSchema>;

export const publicServiceSchema = serviceSchema.pick({
  id: true,
  title: true,
  description: true,
  price: true,
  durationMinutes: true,
  sortOrder: true,
});

export type PublicService = z.infer<typeof publicServiceSchema>;

export const publicTimeOffSummarySchema = timeOffSchema.pick({
  startDate: true,
  endDate: true,
  isFullDay: true,
});

export type PublicTimeOffSummary = z.infer<typeof publicTimeOffSummarySchema>;

export interface PublicMasterPageData {
  master: PublicMasterProfile;
  locations: PublicLocation[];
  services: PublicService[];
  timeOffs: PublicTimeOffSummary[];
}

const uniqueServiceIdsSchema = z
  .array(UUIDSchema)
  .min(1, 'Выберите хотя бы одну услугу')
  .refine(
    (ids) => new Set(ids).size === ids.length,
    'Услуги не должны дублироваться'
  );

export const getAvailableSlotsInputSchema = z.object({
  masterSlug: z.string().trim().min(2).max(50),
  locationId: locationSchema.shape.id,
  serviceIds: uniqueServiceIdsSchema,
  bookingDate: bookingSchema.shape.bookingDate,
});

export type GetAvailableSlotsInput = z.infer<typeof getAvailableSlotsInputSchema>;

export interface AvailableSlotsResult {
  bookingDate: PublicBookingConfirmation['bookingDate'];
  timezone: PublicLocation['timezone'];
  slots: number[];
  totalDurationMinutes: PublicBookingConfirmation['totalDurationMinutes'];
  totalPrice: PublicBookingConfirmation['totalPrice'];
}

export const createPublicBookingSchema = getAvailableSlotsInputSchema.extend({
  startMinutes: bookingSchema.shape.startMinutes,
  clientName: z
    .string()
    .trim()
    .min(2, 'Укажите ваше имя (минимум 2 символа)')
    .max(100, 'Имя не должно превышать 100 символов'),
  clientPhone: z
    .string()
    .trim()
    .min(6, 'Укажите корректный номер телефона')
    .max(25, 'Телефон не должен превышать 25 символов'),
  clientEmail: z
    .string()
    .trim()
    .max(255, 'Email не должен превышать 255 символов')
    .transform((v) => (v.length > 0 ? v : null))
    .nullable()
    .optional()
    .default(null)
    .refine(
      (v) => v === null || z.email().safeParse(v).success,
      'Некорректный email'
    ),
  clientComment: z
    .string()
    .trim()
    .max(500, 'Комментарий не должен превышать 500 символов')
    .transform((v) => (v.length > 0 ? v : null))
    .nullable()
    .optional()
    .default(null),
});

export type CreatePublicBookingInput = z.infer<typeof createPublicBookingSchema>;

export const publicBookingConfirmationSchema = bookingSchema
  .pick({
    bookingCode: true,
    bookingDate: true,
    startMinutes: true,
    totalDurationMinutes: true,
    totalPrice: true,
  })
  .extend({
    status: z.literal('pending'),
    endMinutes: z.number().int().min(1).max(1440),
    masterName: userSchema.shape.fullName,
    locationTitle: locationSchema.shape.title,
    locationAddress: locationSchema.shape.address,
    locationTimezone: locationSchema.shape.timezone,
    services: bookingSchema.shape.servicesSnapshot,
  });

export type PublicBookingConfirmation = z.infer<
  typeof publicBookingConfirmationSchema
>;
