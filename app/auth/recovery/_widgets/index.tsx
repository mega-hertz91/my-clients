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

  const actionCallback = async (_prev: ActionFormState, formData: FormData) => {
    const { data, ...state } = (await recovery(_prev, formData)) as {
      data?: ResetPasswordInput;
    } & ActionFormState;

    if (state.success && data) {
      toast.success(`Письмо отправлено на ${data.email}`, {
        description:
          "Пожалуйста, проверьте вашу почту и следуйте инструкциям для восстановления пароля.",
      });

      router.push("/auth/sign-in"); // TODO: можно сделать таймер на 5 секунд и потом редиректить, чтобы пользователь успел прочитать сообщение
    }

    return state;
  };

  return <FormTemplate schema={scheme} action={actionCallback} />;
};
