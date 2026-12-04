import { redis, getOrder } from './redis';
import type { Order } from './types';

export type Warranty = {
  orderId: string;
  message: string;
  status: 'open' | 'processing' | 'resolved' | 'rejected';
  reply: string;
  createdAt: string;
  updatedAt: string;
};

function parseMaybeJson<T>(raw: unknown): T | null {
  if (raw == null) return null;
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }
  return raw as T;
}

export async function careOrder(id: string) {
  return getOrder(id, false);
}

export async function expiryMap(id: string): Promise<Record<string, string>> {
  if (!redis) return {};
  try {
    const data = await redis.hgetall<Record<string, string>>(`care:expiry:${id}`);
    return data || {};
  } catch {
    return {};
  }
}

export async function withExpiry(o: Order): Promise<Order> {
  return { ...o, manualExpiry: await expiryMap(o.id) };
}

export async function warranty(id: string): Promise<Warranty | null> {
  if (!redis || !id) return null;
  try {
    const raw = await redis.get(`care:warranty:${id}`);
    return parseMaybeJson<Warranty>(raw);
  } catch {
    return null;
  }
}

export function validDate(s: unknown): s is string {
  return (
    typeof s === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(s) &&
    Number.isFinite(Date.parse(s)) &&
    new Date(s).toISOString().slice(0, 10) === s
  );
}
