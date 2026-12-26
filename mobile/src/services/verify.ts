export type VerifyResult = {
  verified?: boolean;
  reason?: 'HASH_NOT_FOUND' | 'PARCEL_NOT_IN_DB';
  ownerCnic?: string;
  khasraNumber?: string;
  khataNumber?: string;
  khewatNumber?: string;
  mauza?: string;
  tehsil?: string;
  district?: string;
  area?: number | string;
  areaUnit?: string;
  landUse?: string;
};

export function extractHash(qrText: string) {
  return qrText.trim().match(/\/verify\/([A-Za-z0-9_-]+)\/?$/)?.[1] ?? null;
}

export async function verifyHash(hash: string): Promise<VerifyResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const res = await fetch(
      `${process.env.EXPO_PUBLIC_API_URL}/parcels/verify/${hash}/data`,
      { signal: controller.signal },
    );
    if (!res.ok) throw new Error(`Request failed (${res.status})`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}