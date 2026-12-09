import axios from 'axios';

/**
 * Extracts a user-friendly error message from an unknown error (e.g. AxiosError, Error, string).
 */
export function formatApiError(
  error: unknown,
  fallbackMessage = 'An unexpected error occurred. Please try again.',
): string {
  if (axios.isAxiosError(error)) {
    const apiMessage = error.response?.data?.error?.message;
    if (typeof apiMessage === 'string' && apiMessage.trim().length > 0) {
      return apiMessage;
    }
    if (error.response?.data?.message) {
      return String(error.response.data.message);
    }
    if (error.message) {
      return error.message;
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  if (typeof error === 'string') {
    return error;
  }

  return fallbackMessage;
}

/**
 * The stable error code of a BFF/backend error (e.g. `AUTH_EMAIL_NOT_VERIFIED`,
 * `CONCURRENCY_CONFLICT`) — branch on it, never on messages.
 */
export function apiErrorCode(error: unknown): string | undefined {
  if (axios.isAxiosError(error)) {
    const code = error.response?.data?.error?.code;
    if (typeof code === 'string') return code;
  }
  return undefined;
}
