export type Nullable<T> = T | null;

export type ThemeMode = 'light' | 'dark' | 'system';

export type ResolvedTheme = 'light' | 'dark';

export interface SelectOption<TValue extends string | number = string> {
  label: string;
  value: TValue;
  disabled?: boolean;
}

export interface BreadcrumbItem {
  label: string;
  path?: string;
}
