import { isAxiosError } from 'axios';

export interface ApiErrorInfo {
  status: number | null;
  title: string;
  message: string;
  retryAfterSeconds: number | null;
  fieldErrors: Record<string, string[]>;
}

const STATUS_TITLES: Record<number, string> = {
  400: 'Please check the form',
  401: 'Session expired',
  403: 'Not allowed',
  404: 'Not found',
  409: 'Changed elsewhere',
  422: 'Cannot complete this action',
  429: 'Too many requests',
  500: 'Server error',
  502: 'AI service unavailable',
  503: 'Service unavailable',
};

// Messages that do not depend on the server wording
const FIXED_MESSAGES: Partial<Record<number, string>> = {
  401: 'Your session has expired. Sign in again to continue.',
  403: 'You do not have permission to do this.',
};

const parseRetryAfter = (value: unknown): number | null => {
  if (typeof value !== 'string') return null;
  const seconds = Number(value);
  return Number.isFinite(seconds) && seconds > 0 ? Math.ceil(seconds) : null;
};

// Express validation returns { errors: { fieldName: string[] } }
const readFieldErrors = (data: unknown): Record<string, string[]> => {
  const errors = (data as { errors?: unknown } | undefined)?.errors;
  if (!errors || typeof errors !== 'object' || Array.isArray(errors)) return {};
  return Object.fromEntries(
    Object.entries(errors)
      .filter((entry): entry is [string, unknown[]] => Array.isArray(entry[1]) && entry[1].length > 0)
      .map(([key, messages]) => [key, messages.map(String)])
  );
};

/**
 * Turns any thrown request error into a message the UI can show.
 * Status-specific titles are shared; the message prefers the server's wording.
 */
export const getApiError = (error: unknown, fallbackMessage: string): ApiErrorInfo => {
  if (!isAxiosError(error)) {
    return { status: null, title: 'Unexpected error', message: fallbackMessage, retryAfterSeconds: null, fieldErrors: {} };
  }

  if (!error.response) {
    const timedOut = error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT';
    return {
      status: null,
      title: timedOut ? 'Request timed out' : 'Network error',
      message: timedOut
        ? 'The server took too long to respond. Reload to check whether it was saved before trying again.'
        : 'Could not reach the server. Check your connection and try again.',
      retryAfterSeconds: null,
      fieldErrors: {},
    };
  }

  const { status, data, headers } = error.response;
  const body = data as { message?: unknown } | undefined;
  const serverMessage = typeof body?.message === 'string' ? body.message.trim() : '';

  return {
    status,
    title: STATUS_TITLES[status] ?? 'Something went wrong',
    message: FIXED_MESSAGES[status] ?? (serverMessage || fallbackMessage),
    retryAfterSeconds: parseRetryAfter(headers?.['retry-after']),
    fieldErrors: readFieldErrors(data),
  };
};
