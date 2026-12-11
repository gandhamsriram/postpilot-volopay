const API_BASE_URL = (
  process.env.POSTPILOT_API_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '');

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  count?: number;
  message?: string;
  id?: string;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const url = `${API_BASE_URL}${path}`;
  let response: Response;

  try {
    response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    throw new Error(
      `Cannot reach PostPilot backend at ${API_BASE_URL}. Ensure Express server is running. (${message})`
    );
  }

  const payload = (await response.json().catch(() => ({}))) as ApiResponse<T>;
  if (!response.ok || payload.success === false) {
    throw new Error(
      payload.message || `Backend request failed with HTTP ${response.status}`
    );
  }

  return payload;
}
