"use server";

import { ActionFormState } from "@/shared/types";
import { parseFormData } from "@/shared/lib/utils";
import { cookies } from "next/headers";

import {type SignInFormData, validationSchema } from "../_types/sign-in-form.schema";

export async function signIn(
  _prevState: ActionFormState<SignInFormData>,
  formData: FormData,
): Promise<ActionFormState<SignInFormData>> {
  const timestamp = Date.now();

  const validationState = parseFormData(validationSchema, formData);

  const validationResponse = validationState
  if (!validationResponse.success) return validationResponse;

  const { data } = validationResponse;

  try {
    const response = await fetch("http://localhost:3000/api/auth/sign-in", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    const result = await response.json();

    if (!result.success) {
      return {
        success: false,
        message: result.message ?? "Ошибка авторизации",
        errors: result.errors ?? {},
        timestamp,
        values: data,
      };
    }

    const cookieStore = await cookies()

    cookieStore.set('authToken', 'your-auth-token', {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
    });

    return {
      success: true,
      message: result.message ?? "Авторизация прошла успешно",
      timestamp,
    };
  } catch {
    return {
      success: false,
      message: "Ошибка авторизации (не удалось подключиться к серверу)",
      timestamp,
      errors: { 'login': ['Не удалось подключиться к серверу'] },
      values: data,
    };
  }
}
