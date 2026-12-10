"use server";

import type { ActionFormState } from "@/shared/types";
import { parseFormData } from "@/shared/lib/utils";

import { type SignInInput, signInSchema as validationSchema } from "@/shared/types/entity";

export async function signInAction(
  _prevState: ActionFormState,
  formData: FormData,
): Promise<ActionFormState<SignInInput>> {
  return parseFormData(validationSchema, formData);
}
