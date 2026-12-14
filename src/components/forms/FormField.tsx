import { useId } from 'react';
import {
  type Control,
  Controller,
  type ControllerRenderProps,
  type FieldPath,
  type FieldValues,
} from 'react-hook-form';

import { cn } from '@/lib/utils';

export interface FormFieldRenderArgs<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> {
  field: ControllerRenderProps<TFieldValues, TName>;
  fieldId: string;
  hasError: boolean;
  describedBy?: string;
}

export interface FormFieldProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> {
  control: Control<TFieldValues>;
  name: TName;
  label?: string;
  hint?: string;
  required?: boolean;
  className?: string;
  children: (args: FormFieldRenderArgs<TFieldValues, TName>) => React.ReactNode;
}

export function FormField<TFieldValues extends FieldValues, TName extends FieldPath<TFieldValues>>({
  control,
  name,
  label,
  hint,
  required = false,
  className,
  children,
}: FormFieldProps<TFieldValues, TName>) {
  const generatedId = useId();
  const fieldId = `field-${generatedId}`;
  const errorId = `${fieldId}-error`;
  const hintId = `${fieldId}-hint`;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const errorMessage = fieldState.error?.message;
        const hasError = Boolean(errorMessage);
        const describedBy = hasError ? errorId : hint ? hintId : undefined;

        return (
          <div className={cn('flex flex-col gap-1.5', className)}>
            {label ? (
              <label
                htmlFor={fieldId}
                className="text-sm font-medium text-[var(--color-text-primary)]"
              >
                {label}
                {required ? (
                  <span className="ml-1 text-[var(--color-error)]" aria-hidden="true">
                    *
                  </span>
                ) : null}
              </label>
            ) : null}

            {children({ field, fieldId, hasError, describedBy })}

            {hasError ? (
              <p
                id={errorId}
                role="alert"
                className="text-xs font-medium text-[var(--color-error)]"
              >
                {errorMessage}
              </p>
            ) : hint ? (
              <p id={hintId} className="text-xs text-[var(--color-text-muted)]">
                {hint}
              </p>
            ) : null}
          </div>
        );
      }}
    />
  );
}
