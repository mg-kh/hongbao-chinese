import { isAxiosError } from "axios";

/**
 * The message to show for a failed request: the API's own explanation
 * (`{ message }` in the error body) when there is one, rather than axios's
 * generic "Request failed with status code 409". Nest validation errors can
 * send an array of messages; they are joined.
 */
export const apiErrorMessage = (error: unknown): string | undefined => {
  if (isAxiosError(error)) {
    const message = (error.response?.data as { message?: unknown } | undefined)
      ?.message;
    if (Array.isArray(message)) return message.join(", ");
    if (typeof message === "string" && message) return message;
  }
  return error instanceof Error ? error.message : undefined;
};
