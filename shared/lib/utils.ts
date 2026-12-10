export { cn } from "cn";
import { z, flattenError } from "zod";
import { ActionFormState, FormFieldConfig } from "../types";

export const sleep = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

const DEFAULT_EXCLUDE = ["password", "confirmPassword", "newPassword"];

/**
 * Метод для общей валидации форм. Всегда возращает **state** и возвращает **data** (поля, прошедшие проверку) в случае успешной валидации
 * @param schema
 * @param formData
 * @param excludeFields
 * @returns
 */
export function parseFormData<T extends z.ZodRawShape>(
  schema: z.ZodObject<T>,
  formData: FormData,
  excludeFields: string[] = DEFAULT_EXCLUDE,
): ActionFormState<z.infer<z.ZodObject<T>>> {
  const rawData: Record<string, unknown> = {};

  for (const key of Object.keys(schema.shape)) {
    rawData[key] = formData.get(key);
  }

  const { success, error, data } = schema.safeParse(rawData);
  const timestamp = Date.now();

  const safeValues: Record<string, string> = {};

  if (!success && !data) {
    //TODO: оптимизировать до O(n)
    for (const [key, value] of Object.entries(rawData)) {
      if (!excludeFields.includes(key) && typeof value === "string") {
        safeValues[key] = value;
      }
    }

    return {
      success: false,
      message: "Ошибка валидации",
      errors: flattenError(error)?.fieldErrors as Record<string, string[]>,
      values: safeValues,
      timestamp,
    };
  } else {
    return {
      success: true,
      message: "Валидация прошла успешно",
      timestamp,
      data,
    };
  }
}

/**
 * ===========================================================================================
 * Меод для извлечения полей из схемы валидации Zod для генерации форм
 * ===========================================================================================
 */
export const getFormFields = (schema: z.ZodObject): FormFieldConfig[] => {
  return Object.entries(schema.shape).map(([name, fieldSchema]) => {
    const zodField = fieldSchema as z.ZodTypeAny;
    // Извлекаем метаданные, которые мы передали в .meta()
    const meta = (zodField.meta?.() || {}) as Partial<FormFieldConfig>;

    return {
      ...meta,
      name,
      required: !zodField.isOptional(),
    };
  });
}
