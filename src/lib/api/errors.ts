/**
 * Every error the backend returns is an RFC 9457 "Problem Details" JSON body
 * (see ApiExceptionHandler.java in the backend). This module turns that body into one
 * typed `ApiError` so the rest of the app never has to parse raw responses.
 */

/** One invalid field from a 400 "Validation failed" response. `field` uses Java paths: `lines[0].quantity`. */
export interface FieldError {
  field: string;
  message: string;
}

/** The JSON body of an error response. Every property is optional because proxies or crashes may return anything. */
export interface ProblemDetail {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  /** Stable machine-readable code for business errors, e.g. `INSUFFICIENT_STOCK`. */
  code?: string;
  /** Matches the backend log line for this request; show it so support can find the error. */
  correlationId?: string;
  errors?: FieldError[];
  details?: Record<string, unknown>;
}

export class ApiError extends Error {
  readonly status: number;
  readonly title: string;
  readonly code?: string;
  readonly correlationId?: string;
  readonly fieldErrors: FieldError[];
  /** Last path segment of `type`, e.g. `csrf-token-invalid`, `validation-failed`. */
  readonly typeSlug?: string;
  readonly problem: ProblemDetail;

  constructor(status: number, problem: ProblemDetail) {
    super(problem.detail ?? problem.title ?? `Request failed with status ${status}`);
    this.name = "ApiError";
    this.status = status;
    this.title = problem.title ?? "Request failed";
    this.code = problem.code;
    this.correlationId = problem.correlationId;
    this.fieldErrors = Array.isArray(problem.errors) ? problem.errors : [];
    this.typeSlug = problem.type?.split("/").pop();
    this.problem = problem;
  }

  get isUnauthorized() {
    return this.status === 401;
  }

  get isForbidden() {
    return this.status === 403;
  }

  get isCsrfFailure() {
    return this.status === 403 && this.typeSlug === "csrf-token-invalid";
  }

  get isValidation() {
    return this.status === 400 && this.fieldErrors.length > 0;
  }
}

/** Thrown when the request never got an HTTP response (backend down, network lost). */
export class NetworkError extends Error {
  constructor(cause: unknown) {
    super("Cannot reach the server. Check your connection and that the backend is running.");
    this.name = "NetworkError";
    this.cause = cause;
  }
}

/** Builds an ApiError from a failed Response, tolerating non-JSON bodies (e.g. a proxy's HTML 502 page). */
export async function toApiError(response: Response): Promise<ApiError> {
  let problem: ProblemDetail = {};
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("json")) {
    try {
      problem = (await response.json()) as ProblemDetail;
    } catch {
      // Malformed JSON: fall through to the generic message below.
    }
  }
  if (!problem.detail && !problem.title) {
    problem = {
      ...problem,
      title: response.statusText || "Request failed",
      detail: fallbackMessage(response.status),
    };
  }
  return new ApiError(response.status, problem);
}

function fallbackMessage(status: number): string {
  if (status === 502 || status === 503 || status === 504) {
    return "The server is unavailable right now. Try again in a moment.";
  }
  if (status >= 500) return "An unexpected server error occurred.";
  return `Request failed with status ${status}.`;
}

/** A human-readable message for any thrown value. Use this in toasts and inline alerts. */
export function errorMessage(error: unknown): string {
  if (error instanceof ApiError || error instanceof NetworkError) return error.message;
  if (error instanceof Error) return error.message;
  return "Something went wrong.";
}
