"use client";

import type { ActionFormState } from "@/shared/types";
import type { ResetPasswordInput } from "@/shared/types/entity";

import { toast } from "sonner";
import { useRouter } from "next/navigation";

import { FormTemplate } from "../../_components";
import { recovery } from "../../_actions";
import { scheme } from "../../_types/recovery-form.config";

export const RecoveryFormWidget = () => {
  const router = useRouter();

  const actionCallback = async (
    _prev: ActionFormState<ResetPasswordInput>,
    formData: FormData
  ): Promise<ActionFormState<ResetPasswordInput>> => {
    const state = await recovery(_prev, formData);

    if (state.success === true && state.data) {
      toast.success(`Письмо отправлено на ${state.data.email}`, {
        description:
          "Пожалуйста, проверьте вашу почту и следуйте инструкциям для восстановления пароля.",
      });

      router.push("/auth/sign-in");
    }

    return state;
  };

  return <FormTemplate schema={scheme} action={actionCallback} />;
};
