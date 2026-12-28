"use client";

import type { FormSchema, ActionFormState } from "@/shared/types";
import { z } from "zod";
import { getFormFields } from "@/shared/lib/utils";

import { Button, Input, Textarea } from "@/shared/ui";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSet,
} from "@/shared/ui";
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
  defaultValues?: Partial<Record<string, unknown>>;
  action: (
    state: ActionFormState<z.infer<FormSchema<T>["validationSchema"]>>,
    formData: FormData,
  ) => Promise<ActionFormState<z.infer<FormSchema<T>["validationSchema"]>>>;
};

export const Form = <T extends z.ZodObject>({
  schema,
  defaultValues,
  action,
}: FormProps<T>) => {
  const [state, formAction, pending] = useActionState<
    ActionFormState<z.infer<FormSchema<T>["validationSchema"]>>,
    FormData
  >(action, { success: "idle" });

  const fields = getFormFields(schema.validationSchema);

  const resolveDefaultValue = (name: string) => {
    if (state.success === false && state.values?.[name] !== undefined) {
      return getDefaultValue(state.values[name]);
    }
    if (state.success === true && state.data?.[name] !== undefined) {
      return getDefaultValue(state.data[name]);
    }
    return getDefaultValue(defaultValues?.[name]);
  };

  return (
    <form action={formAction} className="w-full">
      <FieldSet className="mb-6">
        <FieldGroup>
          {fields.map((field) => {
            const hasError = !state.success && Boolean(state.fieldErrors?.[field.name]);
            const errorId = hasError ? `${field.name}-error` : undefined;
            const fieldValue = resolveDefaultValue(field.name);

            return (
              <Field key={field.name}>
                <FieldLabel htmlFor={field.name}>{field.label}</FieldLabel>
                {field.type === "textarea" ? (
                  <Textarea
                    id={field.name}
                    placeholder={field.placeholder}
                    name={field.name}
                    aria-invalid={hasError ? "true" : "false"}
                    aria-describedby={errorId}
                    defaultValue={fieldValue}
                  />
                ) : (
                  <Input
                    id={field.name}
                    type={field.type ?? "text"}
                    placeholder={field.placeholder}
                    name={field.name}
                    aria-invalid={hasError ? "true" : "false"}
                    aria-describedby={errorId}
                    defaultValue={fieldValue}
                  />
                )}
                {field.description && (
                  <p className="text-xs text-muted-foreground">
                    {field.description}
                  </p>
                )}
                {hasError && (
                  <FieldError id={errorId}>
                    {state.fieldErrors?.[field.name]}
                  </FieldError>
                )}
              </Field>
            );
          })}
        </FieldGroup>
      </FieldSet>
      <Button size="lg" className="w-full" type="submit" disabled={pending}>
        {schema.submitLabel}
      </Button>
    </form>
  );
};
