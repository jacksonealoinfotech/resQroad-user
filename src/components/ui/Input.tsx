import { Input as AntInput, type InputProps as AntInputProps, type InputRef } from 'antd';
import type { TextAreaProps as AntTextAreaProps } from 'antd/es/input';
import { forwardRef } from 'react';

import { cn } from '@/lib/utils';

export type InputProps = AntInputProps;

export const Input = forwardRef<InputRef, InputProps>(function Input({ className, ...props }, ref) {
  return <AntInput ref={ref} className={cn('rounded-md', className)} {...props} />;
});

export const PasswordInput = forwardRef<InputRef, InputProps>(function PasswordInput(
  { className, ...props },
  ref,
) {
  return <AntInput.Password ref={ref} className={cn('rounded-md', className)} {...props} />;
});

export type TextareaProps = AntTextAreaProps;

export function Textarea({ className, rows = 4, ...props }: TextareaProps) {
  return <AntInput.TextArea rows={rows} className={cn('rounded-md', className)} {...props} />;
}
