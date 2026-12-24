export const BASE = process.env.EXPO_PUBLIC_API_URL;

export async function apiFetch(path: string, body?: object, token?: string | null) {
  const res = await fetch(`${BASE}${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.message || 'Request failed.'), { status: res.status });
  return data;
}