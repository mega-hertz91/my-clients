"use client";

import { FormSchema, ActionFormState } from "@/shared/types";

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

const initialState: ActionFormState<Record<string, unknown>> = {
  success: 'idle',
};

export const Form = <T extends FormSchema>({ schema, action }: {
  schema: T;
  action: (prevState: ActionFormState<Record<string, unknown>>, formData: FormData) => Promise<ActionFormState<Record<string, unknown>>>;
}) => {
  const [state, formAction, pending] = useActionState<ActionFormState<Record<string, unknown>>, FormData>(
    action,
    initialState,
  );

  return (
    <form
      action={formAction}
      className="w-full"
    >
      <FieldSet className="mb-8">
        <FieldGroup>
          {schema.fields.map((field) => (
            <Field key={field.name}>
              <FieldLabel htmlFor={field.name}>{field.label}</FieldLabel>
              <Input
                id={field.name}
                type={field.type ?? "text"}
                placeholder={field.placeholder}
                name={field.name}
                aria-invalid={
                  !state.success && state.fieldErrors?.[field.name] ? "true" : "false"
                }
                aria-describedby={
                  !state.success && state.fieldErrors?.[field.name] ? `${field.name}-error` : undefined
                }
                defaultValue={state?.values?.[field.name]}
              />
              { !state.success && state.fieldErrors?.[field.name] && (
                <FieldError id={`${field.name}-error`}>{state.fieldErrors?.[field.name]}</FieldError>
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
