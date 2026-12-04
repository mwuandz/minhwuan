import { redis, getOrder } from './redis';
import type { Order } from './types';
export type Warranty = { orderId:string; message:string; status:'open'|'processing'|'resolved'|'rejected'; reply:string; createdAt:string; updatedAt:string };
export async function careOrder(id:string) { return getOrder(id); }
export async function expiryMap(id:string):Promise<Record<string,string>> { return redis ? (await redis.hgetall<Record<string,string>>(`care:expiry:${id}`)) || {} : {}; }
export async function withExpiry(o:Order):Promise<Order> { return {...o, manualExpiry:await expiryMap(o.id)}; }
export async function warranty(id:string):Promise<Warranty|null> { return redis ? await redis.get<Warranty>(`care:warranty:${id}`) : null; }
export function validDate(s:unknown):s is string { return typeof s==='string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0,10)===s; }
