// Cliente HTTP pequeño para hablar con la API (api-anime).
// Prueba cada URL candidata hasta que alguna responda; si la API ya respondió
// con un error HTTP (4xx/5xx) NO sigue probando otras URLs.

import { getCandidateBaseUrls } from '@/context/AuthContext';

// Error que trae el código de estado que devolvió la API.
export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  timeoutMs = 4000,
): Promise<T> {
  let lastError: unknown = null;

  for (const baseUrl of getCandidateBaseUrls()) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);

      const res = await fetch(`${baseUrl}${path}`, {
        ...options,
        signal: controller.signal,
      });
      clearTimeout(timer);

      if (!res.ok) {
        // La API respondió: devolvemos el error en vez de probar otra URL.
        let mensaje = `Error HTTP ${res.status}`;
        try {
          const data = await res.json();
          if (typeof data?.message === 'string') mensaje = data.message;
        } catch {
          // respuesta sin cuerpo JSON: nos quedamos con el mensaje genérico
        }
        throw new ApiError(res.status, mensaje);
      }

      return (await res.json()) as T;
    } catch (err) {
      if (err instanceof ApiError) throw err; // la API ya contestó
      lastError = err; // red o timeout: probamos la siguiente URL
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error('No se pudo contactar la API');
}

// GET helper con JSON.
export function apiGet<T>(path: string): Promise<T> {
  return apiFetch<T>(path);
}

// POST helper con JSON.
export function apiPost<T>(path: string, body: unknown): Promise<T> {
  return apiFetch<T>(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

// DELETE helper con JSON.
export function apiDelete<T>(path: string): Promise<T> {
  return apiFetch<T>(path, { method: 'DELETE' });
}
