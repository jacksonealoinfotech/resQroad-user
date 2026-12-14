import type { Control, FieldPath, FieldValues } from 'react-hook-form';

import { FormField } from '@/components/forms/FormField';
import { Input, PasswordInput, Textarea } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Checkbox } from '@/components/ui/SelectionControls';
import type { SelectOption } from '@/types';

interface BaseFormControlProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> {
  control: Control<TFieldValues>;
  name: TName;
  label?: string;
  hint?: string;
  required?: boolean;
  className?: string;
  disabled?: boolean;
}

export interface FormInputProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> extends BaseFormControlProps<TFieldValues, TName> {
  type?: 'text' | 'email' | 'password' | 'url' | 'tel';
  placeholder?: string;
  autoComplete?: string;
  prefix?: React.ReactNode;
}

export function FormInput<TFieldValues extends FieldValues, TName extends FieldPath<TFieldValues>>({
  control,
  name,
  label,
  hint,
  required,
  className,
  disabled,
  type = 'text',
  placeholder,
  autoComplete,
  prefix,
}: FormInputProps<TFieldValues, TName>) {
  return (
    <FormField
      control={control}
      name={name}
      label={label}
      hint={hint}
      required={required}
      className={className}
    >
      {({ field, fieldId, hasError, describedBy }) => {
        const InputComponent = type === 'password' ? PasswordInput : Input;
        return (
          <InputComponent
            id={fieldId}
            type={type === 'password' ? undefined : type}
            value={typeof field.value === 'string' ? field.value : ''}
            onChange={field.onChange}
            onBlur={field.onBlur}
            name={field.name}
            placeholder={placeholder}
            autoComplete={autoComplete}
            disabled={disabled}
            prefix={prefix}
            status={hasError ? 'error' : undefined}
            aria-invalid={hasError}
            aria-describedby={describedBy}
            size="large"
          />
        );
      }}
    </FormField>
  );
}

export interface FormTextareaProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> extends BaseFormControlProps<TFieldValues, TName> {
  placeholder?: string;
  rows?: number;
}

export function FormTextarea<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  control,
  name,
  label,
  hint,
  required,
  className,
  disabled,
  placeholder,
  rows = 3,
}: FormTextareaProps<TFieldValues, TName>) {
  return (
    <FormField
      control={control}
      name={name}
      label={label}
      hint={hint}
      required={required}
      className={className}
    >
      {({ field, fieldId, hasError, describedBy }) => (
        <Textarea
          id={fieldId}
          value={typeof field.value === 'string' ? field.value : ''}
          onChange={field.onChange}
          onBlur={field.onBlur}
          name={field.name}
          placeholder={placeholder}
          rows={rows}
          disabled={disabled}
          status={hasError ? 'error' : undefined}
          aria-invalid={hasError}
          aria-describedby={describedBy}
        />
      )}
    </FormField>
  );
}

export interface FormSelectProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
  TValue extends string | number = string,
> extends BaseFormControlProps<TFieldValues, TName> {
  options: SelectOption<TValue>[];
  placeholder?: string;
}

export function FormSelect<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
  TValue extends string | number = string,
>({
  control,
  name,
  label,
  hint,
  required,
  className,
  disabled,
  options,
  placeholder,
}: FormSelectProps<TFieldValues, TName, TValue>) {
  return (
    <FormField
      control={control}
      name={name}
      label={label}
      hint={hint}
      required={required}
      className={className}
    >
      {({ field, fieldId, hasError, describedBy }) => (
        <Select<TValue>
          id={fieldId}
          value={field.value}
          onChange={field.onChange}
          onBlur={field.onBlur}
          options={options}
          placeholder={placeholder}
          disabled={disabled}
          status={hasError ? 'error' : undefined}
          aria-invalid={hasError}
          aria-describedby={describedBy}
          size="large"
        />
      )}
    </FormField>
  );
}

export interface FormCheckboxProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> extends BaseFormControlProps<TFieldValues, TName> {
  children: React.ReactNode;
}

export function FormCheckbox<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({ control, name, hint, className, disabled, children }: FormCheckboxProps<TFieldValues, TName>) {
  return (
    <FormField control={control} name={name} hint={hint} className={className}>
      {({ field, fieldId, hasError, describedBy }) => (
        <Checkbox
          id={fieldId}
          checked={Boolean(field.value)}
          onChange={(event) => {
            field.onChange(event.target.checked);
          }}
          onBlur={field.onBlur}
          disabled={disabled}
          aria-invalid={hasError}
          aria-describedby={describedBy}
        >
          <span className="text-sm text-[var(--color-text-secondary)]">{children}</span>
        </Checkbox>
      )}
    </FormField>
  );
}
