'use client'

import type { ActionFormState } from "@/shared/types";
import type { SignInFormData } from "../../_types/sign-in-form.schema";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { FormTemplate } from "../../_components"
import { signInAction } from '../../_actions'
import { scheme } from '../../_types/sign-in-form.config';
import { StatusCodes, ReasonPhrases } from "http-status-codes";

const signInHandler = async (data: SignInFormData): Promise<ActionFormState> => {
  const timestamp = Date.now();
  try {
    const response = await signIn("credentials", {
      redirect: false,
      ...data,
    });

    if (!response) throw new Error("Ошибка сервера");

    switch (response.status) {
      case StatusCodes.OK:
        return {
          timestamp,
          success: true,
          errors: {},
        }
      case StatusCodes.UNAUTHORIZED:
        return {
          timestamp,
          values: { login : data.login },
          success: false,
          errors: {
            login: [ReasonPhrases.UNAUTHORIZED],
          },
        }
      default:
        throw new Error(ReasonPhrases.INTERNAL_SERVER_ERROR);
    }

  } catch (error) {
    return {
      timestamp,
      values: { login : data.login },
      success: false,
      errors: {
        login: [(error as Error).message ?? "Ошибка сервера"],
      },
    }
  }
}

export const SignInWidget = () => {
  const router = useRouter();

  const actionCallback = async (_prev: ActionFormState, formData: FormData) => {
    const { data, ...state } = await signInAction(_prev, formData) as { data?: SignInFormData } & ActionFormState;

    if (state.success && data) {
      const authResponse = await signInHandler(data);

      if (authResponse.success) {
        router.push("/admin");
        router.refresh();
      }

      return authResponse;
    }

    return state;
  }

  return <FormTemplate schema={scheme} action={actionCallback} />
}
