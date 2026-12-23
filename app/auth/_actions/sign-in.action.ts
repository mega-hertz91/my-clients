"use server";

import type { ServerAction } from "@/shared/types";
import { flattenError } from "zod";
import { type SignInInput, signInSchema as validationSchema } from "@/shared/types/entity";

export const signInAction: ServerAction<SignInInput> = async (
  _prevState,
  formData
) => {
  const timestamp = Date.now();
  const { success, error, data } = await validationSchema.safeParseAsync(Object.fromEntries(formData.entries()));

  console.log(success, error, data)

  if (!success) {
    return {
      timestamp,
      success: false,
      fieldErrors: flattenError(error).fieldErrors,
      values: {
        username: formData.get("username") as string,
      },
    };
  }

  return {
    timestamp,
    success: true,
    message: "Валидация прошла успешно",
    data,
  };
}
