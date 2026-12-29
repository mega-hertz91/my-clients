"use client";

import { useActionState, useState } from "react";
import { z } from "zod";
import type { ActionFormState, FormSchema } from "@/shared/types";
import { getFormFields } from "@/shared/lib/utils";
import {
  Button,
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSet,
  Input,
  Textarea,
} from "@/shared/ui";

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
};

export type FormProps<T extends z.ZodObject> = {
  schema: FormSchema<T>;
  defaultValues?: Partial<Record<string, unknown>>;
  className?: string;
  stickySubmit?: boolean;
  hideSubmitUntilDirty?: boolean;
  action: (
    state: ActionFormState<z.infer<FormSchema<T>["validationSchema"]>>,
    formData: FormData,
  ) => Promise<ActionFormState<z.infer<FormSchema<T>["validationSchema"]>>>;
};

export const Form = <T extends z.ZodObject>({
  schema,
  defaultValues,
  className,
  stickySubmit = false,
  hideSubmitUntilDirty = false,
  action,
}: FormProps<T>) => {
  const [state, formAction, pending] = useActionState<
    ActionFormState<z.infer<FormSchema<T>["validationSchema"]>>,
    FormData
  >(action, { success: "idle" });

  const [dirtyState, setDirtyState] = useState<{
    dirty: boolean;
    forTimestamp: number;
  }>({ dirty: false, forTimestamp: 0 });

  const fields = getFormFields(schema.validationSchema);
  const stateTimestamp = state.success === "idle" ? 0 : state.timestamp;

  const resolveBaselineValue = (name: string) => {
    if (state.success === true && state.data?.[name] !== undefined) {
      return getDefaultValue(state.data[name]);
    }
    return getDefaultValue(defaultValues?.[name]);
  };

  const resolveDefaultValue = (name: string) => {
    if (state.success === false && state.values?.[name] !== undefined) {
      return getDefaultValue(state.values[name]);
    }
    return resolveBaselineValue(name);
  };

  const handleFormInput = (e: React.FormEvent<HTMLFormElement>) => {
    if (!hideSubmitUntilDirty) return;
    const fd = new FormData(e.currentTarget);
    const changed = fields.some((field) => {
      const current = fd.get(field.name);
      const currentStr = typeof current === "string" ? current : "";
      return currentStr !== resolveBaselineValue(field.name);
    });
    setDirtyState({ dirty: changed, forTimestamp: stateTimestamp });
  };

  const isDirty =
    state.success === false ||
    (dirtyState.dirty && dirtyState.forTimestamp === stateTimestamp);
  const showSubmit = !hideSubmitUntilDirty || isDirty || pending;

  return (
    <form
      action={formAction}
      onInput={handleFormInput}
      onChange={handleFormInput}
      className={
        stickySubmit
          ? `flex w-full flex-1 flex-col ${className ?? ""}`
          : `w-full ${className ?? ""}`
      }
    >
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

      {showSubmit && (
        <div className={stickySubmit ? "mt-auto pt-2" : undefined}>
          <Button size="lg" className="w-full" type="submit" disabled={pending}>
            {pending ? "Сохранение…" : schema.submitLabel}
          </Button>
        </div>
      )}
    </form>
  );
};
