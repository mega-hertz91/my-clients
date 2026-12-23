"use client";

import type { FormSchema, ActionFormState } from "@/shared/types";
import { z } from "zod";
import { getFormFields } from "@/shared/lib/utils";

import { Button } from "@/shared/ui";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSet,
} from "@/shared/ui";
import { Input } from "@/shared/ui";
import { useActionState } from "react";

const getDefaultValue = (val: unknown) => {
  switch (typeof val) {
    case "string":
      return val;
    case "number":
      return val.toString();
    case "boolean":
      return Boolean(val).toString();
    default:
      return "";
  }
}

export type FormProps<T extends z.ZodObject> = {
  schema: FormSchema<T>;
  action: (
    state: ActionFormState<z.infer<FormSchema<T>["validationSchema"]>>,
    formData: FormData,
  ) => Promise<ActionFormState<z.infer<FormSchema<T>["validationSchema"]>>>;
};

export const Form = <T extends z.ZodObject>({
  schema,
  action,
}: FormProps<T>) => {
  const [state, formAction, pending] = useActionState<
    ActionFormState<z.infer<FormSchema<T>["validationSchema"]>>,
    FormData
  >(action, { success: "idle" });

  const fields = getFormFields(schema.validationSchema);

  return (
    <form action={formAction} className="w-full">
      <FieldSet className="mb-8">
        <FieldGroup>
          {fields.map((field) => (
            <Field key={field.name}>
              <FieldLabel htmlFor={field.name}>{field.label}</FieldLabel>
              <Input
                id={field.name}
                type={field.type ?? "text"}
                placeholder={field.placeholder}
                name={field.name}
                aria-invalid={
                  !state.success && state.fieldErrors?.[field.name]
                    ? "true"
                    : "false"
                }
                aria-describedby={
                  !state.success && state.fieldErrors?.[field.name]
                    ? `${field.name}-error`
                    : undefined
                }
                defaultValue={
                  !state.success && state.values?.[field.name]
                    ? getDefaultValue(state.values?.[field.name])
                    : undefined
                }
              />
              {!state.success && state.fieldErrors?.[field.name] && (
                <FieldError id={`${field.name}-error`}>
                  {state.fieldErrors?.[field.name]}
                </FieldError>
              )}
            </Field>
          ))}
        </FieldGroup>
      </FieldSet>
      <Button size="lg" className="w-full" type="submit" disabled={pending}>
        {schema.submitLabel}
      </Button>
    </form>
  );
};
