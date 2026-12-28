export { cn } from "cn";
import { flattenError, z } from "zod";
import { FormFieldConfig } from "../types";

/**
 * Извлекает словарь ошибок полей из ZodError через актуальный flattenError (Zod v4).
 */
export function getFieldErrors(error: z.ZodError): Record<string, string[]> {
  const { fieldErrors } = flattenError(error);
  const result: Record<string, string[]> = {};
  for (const [key, messages] of Object.entries(fieldErrors)) {
    if (Array.isArray(messages) && messages.length > 0) {
      result[key] = messages;
    }
  }
  return result;
}

export const sleep = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Форматирование минут от полуночи (0..1440) в строку формата "HH:mm"
 */
export function formatMinutesToTime(minutes: number): string {
  const clamped = Math.max(0, Math.min(1440, Math.trunc(minutes)));
  const hh = Math.floor(clamped / 60);
  const mm = clamped % 60;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

// const DEFAULT_EXCLUDE = ["password", "confirmPassword", "newPassword"];

/**
 * Метод для общей валидации форм. Всегда возращает **state** и возвращает **data** (поля, прошедшие проверку) в случае успешной валидации
 * @param schema
 * @param formData
 * @param excludeFields
 * @returns
 */
// export function parseFormData<T extends z.ZodRawShape>(
//   schema: z.ZodObject<T>,
//   formData: FormData,
//   excludeFields: string[] = DEFAULT_EXCLUDE,
// ): ActionFormState {
//   const rawData: Record<string, unknown> = {};
//
//   for (const key of Object.keys(schema.shape)) {
//     rawData[key] = formData.get(key);
//   }
//
//   const { success, error, data } = schema.safeParse(rawData);
//   const timestamp = Date.now();
//
//   const safeValues: Record<string, string> = {};
//
//   if (!success && !data) {
//     for (const [key, value] of Object.entries(rawData)) {
//       if (!excludeFields.includes(key) && typeof value === "string") {
//         safeValues[key] = value;
//       }
//     }
//
//     return {
//       success: false,
//       fieldErrors: flattenError(error).fieldErrors,
//       values: safeValues,
//       timestamp,
//     };
//   } else {
//     return {
//       success: true,
//       message: "Валидация прошла успешно",
//       timestamp,
//       data,
//     };
//   }
// }

/**
 * Меод для извлечения полей из схемы валидации Zod для генерации форм
 */
export const getFormFields = (schema: z.ZodObject): FormFieldConfig[] => {
  const fields: FormFieldConfig[] = [];

  Object.entries(schema.shape).forEach(([name, fieldSchema]) => {
    const zodField = fieldSchema as z.ZodType;
    // Извлекаем метаданные, которые мы передали в .meta()
    const meta = (zodField.meta?.() || {}) as Partial<FormFieldConfig>;

    fields.push({
      name,
      type: meta.type || "text",
      label: meta.label || name,
      ...meta,
    });
  });

  return fields;
}
