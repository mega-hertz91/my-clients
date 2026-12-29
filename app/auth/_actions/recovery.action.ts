"use server";

import type { ServerActionCreate, ResetPasswordInput } from "@/shared/types";
import { flattenError } from "zod";
import { sleep } from "@/shared/lib/utils";
import { resetPasswordSchema } from "@/shared/types/entity";

export const recovery: ServerActionCreate<ResetPasswordInput> = async (
  _prevState,
  formData
) => {
  const timestamp = Date.now();
  await sleep(350);
  const { error, data, success } = await resetPasswordSchema.safeParseAsync(Object.fromEntries(formData.entries()));

  if (!success) return {
    timestamp,
    success: false,
    fieldErrors: flattenError(error).fieldErrors,
    values: {
      email: formData.get("email") as string,
    }
  }

  return {
    timestamp,
    success: true,
    message: "Пароль успешно изменен",
    data,
  }
}
