import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';

import { API_ERROR_CODES } from '@/constants/api.constants';
import { getSafeErrorMessage, isApiError } from '@/utils/error.utils';

/**
 * Applies backend errors to a form: field-level 422 details go onto their inputs and a duplicate
 * email (409) onto the email field. Returns a message for a form-level alert, or null when every
 * problem was attached to a field.
 */
export function applyServerErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fields: readonly Path<T>[],
): string | null {
  if (!isApiError(error)) {
    return getSafeErrorMessage(error);
  }
  if (
    error.code === API_ERROR_CODES.EMAIL_ALREADY_REGISTERED &&
    fields.includes('email' as Path<T>)
  ) {
    setError('email' as Path<T>, { type: 'server', message: error.message });
    return null;
  }
  let attached = false;
  for (const [field, messages] of Object.entries(error.fieldErrors ?? {})) {
    if (fields.includes(field as Path<T>) && messages[0]) {
      setError(field as Path<T>, { type: 'server', message: messages[0] });
      attached = true;
    }
  }
  return attached ? null : getSafeErrorMessage(error);
}
