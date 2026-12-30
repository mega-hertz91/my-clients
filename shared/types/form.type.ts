import { z } from 'zod';

// Поддерживаемые типы инпутов (можно расширять)
export type FieldType =
  | 'text'
  | 'email'
  | 'password'
  | 'number'
  | 'textarea'
  | 'checkbox'
  | 'select';

export type SelectOption = {
  label: string;
  value: string;
}

// Конфигурация одного поля
export type FormFieldConfig = {
  name: string;               // Ключ поля (пойдет в name инпута для FormData) TODO: можно в дальнейшем отказаться, name будет браться из ключа объекта схемы
  label: string;              // Заголовок над полем
  type: FieldType;            // Тип компонента из Shadcn
  placeholder?: string;       // Плейсхолдер
  description?: string;       // Подсказка под полем (FormDescription)
  defaultValue?: string | number | boolean;
  required?: boolean;
  options?: SelectOption[];   // Для type: 'select'
  validation?: z.ZodType;  // Схема валидации конкретного поля (пригодится и для Zod, и для RHF)
}

export type FormFieldMeta = Omit<FormFieldConfig, 'name'>

// Итоговая схема всей формы
export type FormSchema<T extends z.ZodObject> = {
  id: string;
  title?: string;
  description?: string;
  submitLabel: string;
  validationSchema: T; // Схема валидации всей формы (Zod)
}
