/** En local queda vacío (proxy Vite). En Render: URL del Web Service, sin slash final. */
const API_BASE = String(import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

function apiUrl(path: string): string {
  return `${API_BASE}/api${path}`;
}

export class ApiError extends Error {
  status: number;
  codigo?: string;
  extra?: Record<string, unknown>;

  constructor(mensaje: string, status: number, codigo?: string, extra?: Record<string, unknown>) {
    super(mensaje);
    this.status = status;
    this.codigo = codigo;
    this.extra = extra;
  }
}

async function parseError(res: Response): Promise<never> {
  let body: Record<string, unknown> = {};
  try {
    body = await res.json();
  } catch {
    /* ignore */
  }
  throw new ApiError(
    String(body.mensaje || 'Error de comunicación con el servidor.'),
    res.status,
    body.codigo as string | undefined,
    body,
  );
}

export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(apiUrl(path), {
    headers: { 'X-Concierge-Id': 'demo' },
  });
  if (!res.ok) await parseError(res);
  return res.json();
}

export async function apiPostJson<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(apiUrl(path), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Concierge-Id': 'demo',
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) await parseError(res);
  return res.json();
}

export async function apiPostForm<T>(path: string, form: FormData): Promise<T> {
  const res = await fetch(apiUrl(path), {
    method: 'POST',
    headers: { 'X-Concierge-Id': 'demo' },
    body: form,
  });
  if (!res.ok) await parseError(res);
  return res.json();
}
