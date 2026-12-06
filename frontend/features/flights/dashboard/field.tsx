"use client";

import { cloneElement, isValidElement, useId, type ReactElement, type ReactNode } from "react";
import { FormField } from "@/components/ui/form-field";

/**
 * GEN-02: Member 1's shared FormField. FormField needs an input id (htmlFor), so this wrapper
 * creates one and gives it to the input it wraps; the forms just write <Field label=...><input/></Field>.
 */
export function Field({
  label,
  hint,
  error,
  required,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
}) {
  const id = useId();
  const input = isValidElement(children) ? cloneElement(children as ReactElement<{ id?: string }>, { id }) : children;
  return (
    <FormField label={label} htmlFor={id} hint={hint} error={error} required={required}>
      {input}
    </FormField>
  );
}
