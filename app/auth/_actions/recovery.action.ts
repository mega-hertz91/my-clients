"use server";

import { ActionFormState } from "@/shared/types";
import { parseFormData, sleep } from "@/shared/lib/utils";

import {
  type ResetPasswordInput,
  resetPasswordSchema as validationSchema,
} from "@/shared/types/entity";

export async function recovery(
  _prevState: ActionFormState,
  formData: FormData,
): Promise<ActionFormState<ResetPasswordInput>> {
  await sleep(350);

  return parseFormData(validationSchema, formData);
}
