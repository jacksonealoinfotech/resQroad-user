import { Select as AntSelect, type SelectProps as AntSelectProps } from 'antd';

import { cn } from '@/lib/utils';
import type { SelectOption } from '@/types';

export interface SelectProps<TValue extends string | number = string> extends Omit<
  AntSelectProps<TValue>,
  'options'
> {
  options: SelectOption<TValue>[];
}

export function Select<TValue extends string | number = string>({
  className,
  options,
  ...props
}: SelectProps<TValue>) {
  return <AntSelect<TValue> options={options} className={cn('w-full', className)} {...props} />;
}
