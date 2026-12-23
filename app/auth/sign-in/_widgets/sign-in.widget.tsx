'use client'

import type { ActionFormState, SignInInput, ServerAction } from "@/shared/types";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { FormTemplate } from "../../_components"
import { signInAction } from '../../_actions'
import { scheme } from '../../_types/sign-in-form.config';
import { StatusCodes, ReasonPhrases } from "http-status-codes";


const signInHandler = async (data: SignInInput): Promise<ActionFormState<SignInInput>> => {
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
        }
      case StatusCodes.UNAUTHORIZED:
        return {
          timestamp,
          values: { username : data.username },
          success: false,
          fieldErrors: {
            username: [ReasonPhrases.UNAUTHORIZED],
          },
        }
      default:
        throw new Error(ReasonPhrases.INTERNAL_SERVER_ERROR);
    }

  } catch (error) {
    return {
      timestamp,
      values: { username : data.username },
      success: false,
      fieldErrors: {
        username: [(error as Error).message ?? "Ошибка сервера"],
      },
    }
  }
}

export const SignInWidget = () => {
  const router = useRouter();

  const actionCallback: ServerAction<SignInInput> = async (_prev, formData) => {
    const state = await signInAction(_prev, formData);

    if (state.success === true && state.data) {
      const authResponse = await signInHandler(state.data);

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
