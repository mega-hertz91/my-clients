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

export type FormProps = {
  schema: FormSchema;
  action: (prevState: ActionFormState, formData: FormData) => Promise<ActionFormState>;
  onResultAction?: (state: ActionFormState) => void;
};

const initialState: ActionFormState = {
  success: false,
  timestamp: 0,
  errors: {},
};

export const Form = ({ schema, action, onResultAction }: FormProps) => {
  const [state, formAction, pending] = useActionState<ActionFormState, FormData>(
    action,
    initialState,
  );

  if (state.success) {
    onResultAction?.(state);
  }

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
                 state?.errors?.[field.name] ? "true" : "false"
                }
                aria-describedby={
                  state?.errors?.[field.name] ? `${field.name}-error` : undefined
                }
                defaultValue={state?.values?.[field.name]}
              />
              {state?.errors?.[field.name] && (
                <FieldError id={`${field.name}-error`}>{state?.errors[field.name].join(",")}</FieldError>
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
