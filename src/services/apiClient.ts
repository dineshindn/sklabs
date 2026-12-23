const baseUrl = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');
const TIMEOUT_MS = 15_000;

export const isApiConfigured = baseUrl !== '';

export type ApiErrorKind = 'not-configured' | 'network' | 'timeout' | 'rejected' | 'server';

export class ApiError extends Error {
  constructor(
    readonly kind: ApiErrorKind,
    readonly status?: number,
  ) {
    super(`API request failed: ${kind}${status ? ` (${status})` : ''}`);
    this.name = 'ApiError';
  }
}

/** POST JSON to the configured API. Resolves only when the server confirms with a 2xx. */
export async function postJson(path: string, body: unknown): Promise<void> {
  if (!isApiConfigured) throw new ApiError('not-configured');

  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    throw new ApiError(error instanceof DOMException && error.name === 'TimeoutError' ? 'timeout' : 'network');
  }

  if (!response.ok) throw new ApiError(response.status >= 500 ? 'server' : 'rejected', response.status);
}
