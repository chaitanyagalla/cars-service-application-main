// Browser- and server-safe helpers for showing validation errors next to form fields.

/** One message per field, keyed by the field's name. */
export type FieldErrors = Record<string, string>;

type IssueList = { issues: readonly { path: readonly PropertyKey[]; message: string }[] };

/** Keeps the first message for each top-level field, in the order the schema reported them. */
export function fieldErrorsFrom(error: IssueList): FieldErrors {
  const errors: FieldErrors = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? 'form');
    errors[key] ??= issue.message;
  }
  return errors;
}

/** Accepts only a plain `{ field: message }` object from an API response. */
export function parseFieldErrors(value: unknown): FieldErrors {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const errors: FieldErrors = {};
  for (const [key, message] of Object.entries(value).slice(0, 50))
    if (typeof message === 'string' && message) errors[key] = message.slice(0, 300);
  return errors;
}

export function hasFieldErrors(errors: FieldErrors | undefined): errors is FieldErrors {
  return Boolean(errors && Object.keys(errors).length);
}

const statusMessages: Record<number, string> = {
  400: 'Some details could not be read. Check the form and try again.',
  403: 'This request was blocked. Refresh the page and try again.',
  404: 'This item is no longer available. Refresh the page and try again.',
  413: 'The form is too large to send. Shorten the longer fields and try again.',
  415: 'The form could not be sent. Refresh the page and try again.',
  422: 'Some details need fixing. Check the highlighted fields.',
  429: 'Too many attempts. Please wait a few minutes and try again.',
};

/** A friendly message for an HTTP status when the response has no usable error text. */
export function statusMessage(status: number) {
  return (
    statusMessages[status] ||
    (status >= 500
      ? 'Something went wrong on our side. Please try again in a moment.'
      : 'The request could not be completed. Please try again.')
  );
}

/** Reads `{ error, fieldErrors }` from a failed response without trusting its body. */
export async function readApiError(response: Response) {
  const data: unknown = await response.json().catch(() => null);
  const body = data && typeof data === 'object' ? (data as Record<string, unknown>) : {};
  const message =
    typeof body.error === 'string' && body.error.trim()
      ? body.error.slice(0, 300)
      : statusMessage(response.status);
  return { message, fieldErrors: parseFieldErrors(body.fieldErrors) };
}

/** Explains why a fetch rejected (no response at all), such as a timeout or no network. */
export function networkErrorMessage(error: unknown) {
  if (error instanceof DOMException && ['TimeoutError', 'AbortError'].includes(error.name))
    return 'The request took too long. Check your connection and try again.';
  if (typeof navigator !== 'undefined' && navigator.onLine === false)
    return 'You appear to be offline. Reconnect to the internet and try again.';
  return 'We could not reach the server. Check your connection and try again.';
}

/** Focuses the first field (in `order`) that has an error, so keyboard and screen-reader users land on it. */
export function focusFirstError(
  errors: FieldErrors,
  order: readonly string[],
  find: (key: string) => HTMLElement | null,
) {
  const key = order.find((name) => errors[name]);
  const element = key ? find(key) : null;
  element?.focus();
  return key;
}
