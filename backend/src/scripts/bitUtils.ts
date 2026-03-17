import crypto from 'crypto';

export type Network = 'testnet3' | 'testnet4';

const API_ENDPOINTS: Record<Network, string[]> = {
  testnet3: [
  //  "https://blockstream.info/testnet/api",
    "https://mempool.space/testnet/api",
  ],
  testnet4: [
    "https://mempool.space/testnet4/api",       
  ],
 };

const NETWORK: Network = 'testnet3';

const rateLimitedUntil: Record<string, number> = {};

const FALLBACK_ON = new Set([429, 504, 503, 502]);

async function fetchWithFallback(
  path: string,
  options: RequestInit = {},
  timeoutMs = 15000
): Promise<Response> {
  const apis = API_ENDPOINTS[NETWORK];
  let lastError: Error = new Error("All APIs failed");

  for (const base of apis) {
    const blockedUntil = rateLimitedUntil[base] ?? 0;
    if (Date.now() < blockedUntil) {
      const waitSec = ((blockedUntil - Date.now()) / 1000).toFixed(1);
      console.warn(`Skipping ${base} — rate limited for ${waitSec}s more`);
      continue;
    }

    try {
      const res = await fetch(`${base}${path}`, {
        ...options,
        signal: AbortSignal.timeout(timeoutMs),
      });

      if (res.ok) return res;

      if (res.status === 429) {
        const retryAfter = res.headers.get('Retry-After');
        const cooldownMs = retryAfter ? parseInt(retryAfter) * 1000 : 60_000;
        rateLimitedUntil[base] = Date.now() + cooldownMs;
        console.warn(`${base} rate limited — cooling down for ${cooldownMs / 1000}s`);
      }

      if (!FALLBACK_ON.has(res.status)) {
        throw new Error(`HTTP ${res.status}: ${await res.text()}`);
      }

      console.warn(`${base} returned ${res.status}, trying next...`);
    } catch (e) {
      lastError = e as Error;
      console.warn(`${base} failed: ${lastError.message}, trying next...`);
    }
  }

  throw lastError;
}

export function hashDocument(data: string | Buffer): Buffer {
  return crypto.createHash('sha256').update(data).digest();
}

export async function getUTXOs(address: string): Promise<any[]> {
  const res = await fetchWithFallback(`/address/${address}/utxo`);
  return res.json() as Promise<any[]>;
}

export async function checkBalance(address: string) {
  const res = await fetchWithFallback(`/address/${address}`);
  return res.json();
}

export async function broadcastTransaction(txHex: string): Promise<string> {
  const res = await fetchWithFallback(
    '/tx',
    { method: 'POST', body: txHex },
    30000
  );
  return res.text();
}
