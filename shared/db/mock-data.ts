import type { Booking, User } from '@/shared/types';

export const mockMasterId = '11111111-1111-4111-8111-111111111111';
export const mockLocationId = '22222222-2222-4222-8222-222222222222';

export const initialMockBookings: Booking[] = [
  {
    id: 'b0000001-0001-4001-8001-000000000001',
    bookingCode: 'BK-1011',
    status: 'confirmed',
    bookingDate: '2026-12-01',
    startMinutes: 540, // 09:00
    endMinutes: 600, // 10:00
    totalDurationMinutes: 60,
    totalPrice: 2500,
    masterIdSnapshot: mockMasterId,
    masterNameSnapshot: 'Алексей Смирнов',
    locationIdSnapshot: mockLocationId,
    locationTitleSnapshot: 'Студия на Тверской',
    locationAddressSnapshot: 'г. Москва, ул. Тверская, д. 12',
    locationTimezoneSnapshot: 'Europe/Moscow',
    servicesSnapshot: [
      {
        originalServiceId: '33333333-3333-4333-8333-333333333331',
        title: 'Мужская стрижка',
        price: 2500,
        durationMinutes: 60,
      },
    ],
    clientName: 'Дмитрий Иванов',
    clientPhone: '+7 (999) 111-22-33',
    clientEmail: 'dmitry@example.com',
    clientComment: 'Классический фейд, покороче по бокам',
    createdAt: new Date('2026-11-28T10:00:00Z'),
    updatedAt: new Date('2026-11-28T10:00:00Z'),
  },
  {
    id: 'b0000001-0001-4001-8001-000000000002',
    bookingCode: 'BK-1012',
    status: 'confirmed',
    bookingDate: '2026-12-01',
    startMinutes: 630, // 10:30
    endMinutes: 720, // 12:00
    totalDurationMinutes: 90,
    totalPrice: 4000,
    masterIdSnapshot: mockMasterId,
    masterNameSnapshot: 'Алексей Смирнов',
    locationIdSnapshot: mockLocationId,
    locationTitleSnapshot: 'Студия на Тверской',
    locationAddressSnapshot: 'г. Москва, ул. Тверская, д. 12',
    locationTimezoneSnapshot: 'Europe/Moscow',
    servicesSnapshot: [
      {
        originalServiceId: '33333333-3333-4333-8333-333333333332',
        title: 'Стрижка + моделирование бороды',
        price: 4000,
        durationMinutes: 90,
      },
    ],
    clientName: 'Михаил Соколов',
    clientPhone: '+7 (999) 222-33-44',
    clientEmail: null,
    clientComment: null,
    createdAt: new Date('2026-11-29T14:30:00Z'),
    updatedAt: new Date('2026-11-29T14:30:00Z'),
  },
  {
    id: 'b0000001-0001-4001-8001-000000000003',
    bookingCode: 'BK-1013',
    status: 'pending',
    bookingDate: '2026-12-01',
    startMinutes: 780, // 13:00
    endMinutes: 840, // 14:00
    totalDurationMinutes: 60,
    totalPrice: 2500,
    masterIdSnapshot: mockMasterId,
    masterNameSnapshot: 'Алексей Смирнов',
    locationIdSnapshot: mockLocationId,
    locationTitleSnapshot: 'Студия на Тверской',
    locationAddressSnapshot: 'г. Москва, ул. Тверская, д. 12',
    locationTimezoneSnapshot: 'Europe/Moscow',
    servicesSnapshot: [
      {
        originalServiceId: '33333333-3333-4333-8333-333333333331',
        title: 'Мужская стрижка',
        price: 2500,
        durationMinutes: 60,
      },
    ],
    clientName: 'Артем Васильев',
    clientPhone: '+7 (999) 333-44-55',
    clientEmail: 'artem@example.com',
    clientComment: 'Ожидает подтверждения',
    createdAt: new Date('2026-11-30T09:00:00Z'),
    updatedAt: new Date('2026-11-30T09:00:00Z'),
  },
  {
    id: 'b0000001-0001-4001-8001-000000000004',
    bookingCode: 'BK-1014',
    status: 'confirmed',
    bookingDate: '2026-12-01',
    startMinutes: 900, // 15:00
    endMinutes: 960, // 16:00
    totalDurationMinutes: 60,
    totalPrice: 2000,
    masterIdSnapshot: mockMasterId,
    masterNameSnapshot: 'Алексей Смирнов',
    locationIdSnapshot: mockLocationId,
    locationTitleSnapshot: 'Студия на Тверской',
    locationAddressSnapshot: 'г. Москва, ул. Тверская, д. 12',
    locationTimezoneSnapshot: 'Europe/Moscow',
    servicesSnapshot: [
      {
        originalServiceId: '33333333-3333-4333-8333-333333333333',
        title: 'Моделирование бороды',
        price: 2000,
        durationMinutes: 60,
      },
    ],
    clientName: 'Сергей Попов',
    clientPhone: '+7 (999) 444-55-66',
    clientEmail: 'sergey@example.com',
    clientComment: 'Оплата картой на месте',
    createdAt: new Date('2026-11-29T18:00:00Z'),
    updatedAt: new Date('2026-11-29T18:00:00Z'),
  },
  {
    id: 'b0000001-0001-4001-8001-000000000005',
    bookingCode: 'BK-1021',
    status: 'confirmed',
    bookingDate: '2026-12-02',
    startMinutes: 600, // 10:00
    endMinutes: 660, // 11:00
    totalDurationMinutes: 60,
    totalPrice: 2500,
    masterIdSnapshot: mockMasterId,
    masterNameSnapshot: 'Алексей Смирнов',
    locationIdSnapshot: mockLocationId,
    locationTitleSnapshot: 'Студия на Тверской',
    locationAddressSnapshot: 'г. Москва, ул. Тверская, д. 12',
    locationTimezoneSnapshot: 'Europe/Moscow',
    servicesSnapshot: [
      {
        originalServiceId: '33333333-3333-4333-8333-333333333331',
        title: 'Мужская стрижка',
        price: 2500,
        durationMinutes: 60,
      },
    ],
    clientName: 'Иван Кузнецов',
    clientPhone: '+7 (999) 555-66-77',
    clientEmail: 'ivan@example.com',
    clientComment: null,
    createdAt: new Date('2026-11-30T11:00:00Z'),
    updatedAt: new Date('2026-11-30T11:00:00Z'),
  },
  {
    id: 'b0000001-0001-4001-8001-000000000006',
    bookingCode: 'BK-1022',
    status: 'confirmed',
    bookingDate: '2026-12-02',
    startMinutes: 720, // 12:00
    endMinutes: 810, // 13:30
    totalDurationMinutes: 90,
    totalPrice: 4000,
    masterIdSnapshot: mockMasterId,
    masterNameSnapshot: 'Алексей Смирнов',
    locationIdSnapshot: mockLocationId,
    locationTitleSnapshot: 'Студия на Тверской',
    locationAddressSnapshot: 'г. Москва, ул. Тверская, д. 12',
    locationTimezoneSnapshot: 'Europe/Moscow',
    servicesSnapshot: [
      {
        originalServiceId: '33333333-3333-4333-8333-333333333332',
        title: 'Стрижка + моделирование бороды',
        price: 4000,
        durationMinutes: 90,
      },
    ],
    clientName: 'Андрей Морозов',
    clientPhone: '+7 (999) 666-77-88',
    clientEmail: 'andrey@example.com',
    clientComment: 'Постоянный клиент',
    createdAt: new Date('2026-11-30T12:00:00Z'),
    updatedAt: new Date('2026-11-30T12:00:00Z'),
  },
  {
    id: 'b0000001-0001-4001-8001-000000000007',
    bookingCode: 'BK-1031',
    status: 'confirmed',
    bookingDate: '2026-12-03',
    startMinutes: 660, // 11:00
    endMinutes: 720, // 12:00
    totalDurationMinutes: 60,
    totalPrice: 2500,
    masterIdSnapshot: mockMasterId,
    masterNameSnapshot: 'Алексей Смирнов',
    locationIdSnapshot: mockLocationId,
    locationTitleSnapshot: 'Студия на Тверской',
    locationAddressSnapshot: 'г. Москва, ул. Тверская, д. 12',
    locationTimezoneSnapshot: 'Europe/Moscow',
    servicesSnapshot: [
      {
        originalServiceId: '33333333-3333-4333-8333-333333333331',
        title: 'Мужская стрижка',
        price: 2500,
        durationMinutes: 60,
      },
    ],
    clientName: 'Константин Новиков',
    clientPhone: '+7 (999) 777-88-99',
    clientEmail: null,
    clientComment: null,
    createdAt: new Date('2026-11-30T15:00:00Z'),
    updatedAt: new Date('2026-11-30T15:00:00Z'),
  },
  {
    id: 'b0000001-0001-4001-8001-000000000008',
    bookingCode: 'BK-1041',
    status: 'pending',
    bookingDate: '2026-12-04',
    startMinutes: 600, // 10:00
    endMinutes: 690, // 11:30
    totalDurationMinutes: 90,
    totalPrice: 4000,
    masterIdSnapshot: mockMasterId,
    masterNameSnapshot: 'Алексей Смирнов',
    locationIdSnapshot: mockLocationId,
    locationTitleSnapshot: 'Студия на Тверской',
    locationAddressSnapshot: 'г. Москва, ул. Тверская, д. 12',
    locationTimezoneSnapshot: 'Europe/Moscow',
    servicesSnapshot: [
      {
        originalServiceId: '33333333-3333-4333-8333-333333333332',
        title: 'Стрижка + моделирование бороды',
        price: 4000,
        durationMinutes: 90,
      },
    ],
    clientName: 'Павел Романов',
    clientPhone: '+7 (999) 888-99-00',
    clientEmail: 'pavel@example.com',
    clientComment: 'Нужна консультация по уходу',
    createdAt: new Date('2026-12-01T08:30:00Z'),
    updatedAt: new Date('2026-12-01T08:30:00Z'),
  },
  {
    id: 'b0000001-0001-4001-8001-000000000009',
    bookingCode: 'BK-1042',
    status: 'pending',
    bookingDate: '2026-12-04',
    startMinutes: 720, // 12:00
    endMinutes: 780, // 13:00
    totalDurationMinutes: 60,
    totalPrice: 2000,
    masterIdSnapshot: mockMasterId,
    masterNameSnapshot: 'Алексей Смирнов',
    locationIdSnapshot: mockLocationId,
    locationTitleSnapshot: 'Студия на Тверской',
    locationAddressSnapshot: 'г. Москва, ул. Тверская, д. 12',
    locationTimezoneSnapshot: 'Europe/Moscow',
    servicesSnapshot: [
      {
        originalServiceId: '33333333-3333-4333-8333-333333333333',
        title: 'Моделирование бороды',
        price: 2000,
        durationMinutes: 60,
      },
    ],
    clientName: 'Григорий Орлов',
    clientPhone: '+7 (999) 999-00-11',
    clientEmail: null,
    clientComment: null,
    createdAt: new Date('2026-12-01T09:15:00Z'),
    updatedAt: new Date('2026-12-01T09:15:00Z'),
  },
  {
    id: 'b0000001-0001-4001-8001-000000000010',
    bookingCode: 'BK-1043',
    status: 'cancelled',
    bookingDate: '2026-12-02',
    startMinutes: 840, // 14:00
    endMinutes: 900, // 15:00
    totalDurationMinutes: 60,
    totalPrice: 2500,
    masterIdSnapshot: mockMasterId,
    masterNameSnapshot: 'Алексей Смирнов',
    locationIdSnapshot: mockLocationId,
    locationTitleSnapshot: 'Студия на Тверской',
    locationAddressSnapshot: 'г. Москва, ул. Тверская, д. 12',
    locationTimezoneSnapshot: 'Europe/Moscow',
    servicesSnapshot: [
      {
        originalServiceId: '33333333-3333-4333-8333-333333333331',
        title: 'Мужская стрижка',
        price: 2500,
        durationMinutes: 60,
      },
    ],
    clientName: 'Виктор Федоров',
    clientPhone: '+7 (999) 000-22-33',
    clientEmail: 'viktor@example.com',
    clientComment: 'Отменено клиентом',
    createdAt: new Date('2026-11-27T16:00:00Z'),
    updatedAt: new Date('2026-11-28T12:00:00Z'),
  },
];

// In-memory хранилище для демонстрационного режима
const mockBookingsStore = [...initialMockBookings];

export function getMockBookings(): Booking[] {
  return mockBookingsStore;
}

export function getConfirmedBookings(): Booking[] {
  return mockBookingsStore
    .filter((b) => b.status === 'confirmed')
    .sort((a, b) => {
      const dateComparison = a.bookingDate.localeCompare(b.bookingDate);
      if (dateComparison !== 0) return dateComparison;
      return a.startMinutes - b.startMinutes;
    });
}

export function getRequests(status?: string): Booking[] {
  return mockBookingsStore
    .filter((b) => (status && status !== 'all' ? b.status === status : true))
    .sort((a, b) => {
      const aTime = a.createdAt instanceof Date ? a.createdAt.getTime() : new Date(a.createdAt).getTime();
      const bTime = b.createdAt instanceof Date ? b.createdAt.getTime() : new Date(b.createdAt).getTime();
      return bTime - aTime;
    });
}

export function addMockBooking(booking: Booking): Booking {
  mockBookingsStore.push(booking);
  return booking;
}

export function updateMockBooking(id: string, update: Partial<Booking>): Booking | null {
  const index = mockBookingsStore.findIndex((b) => b.id === id);
  if (index === -1) return null;
  const updated = {
    ...mockBookingsStore[index],
    ...update,
    updatedAt: new Date(),
  };
  mockBookingsStore[index] = updated;
  return updated;
}

export function formatMinutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export const mockUsers: User[] = [
  {
    id: 'user-1',
    email: 'admin@example.com',
    role: 'admin',
    fullName: 'Администратор',
    phone: '+7 (999) 123-45-67',
    avatarUrl: null,
    bio: 'Администратор системы',
    slug: 'admin',
    schedule: [],
    slotStepMinutes: 30,
    bufferMinutes: 0,
    isActive: true,
    createdAt: new Date(),
  },
  {
    id: 'user-2',
    email: 'manager@example.com',
    role: 'master',
    fullName: 'Менеджер',
    phone: '+7 (999) 234-56-78',
    avatarUrl: null,
    bio: 'Менеджер по работе с клиентами',
    slug: 'manager',
    schedule: [
      {
        dayOfWeek: 1,
        isWorking: true,
        startMinutes: 540,
        endMinutes: 1020,
        breakStartMinutes: 720,
        breakEndMinutes: 780,
      }
    ],
    slotStepMinutes: 30,
    bufferMinutes: 0,
    isActive: true,
    createdAt: new Date(),
  },
];
