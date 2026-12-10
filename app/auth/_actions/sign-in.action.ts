"use server";

import type { ActionFormState } from "@/shared/types";
import { parseFormData } from "@/shared/lib/utils";

import { type SignInFormData, validationSchema } from "../_types/sign-in-form.schema";

export async function signInAction(
  _prevState: ActionFormState,
  formData: FormData,
): Promise<ActionFormState<SignInFormData>> {
  return parseFormData(validationSchema, formData);
}
