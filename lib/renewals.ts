import type { Order } from './types';
export function renewals(orders: Order[], now = Date.now()) {
  return orders.flatMap(o => o.status !== 'delivered' || !o.deliveredAt ? [] : (o.items || []).flatMap((item, index) => {
    const manual = o.manualExpiry?.[String(index)];
    if (manual && Number.isFinite(Date.parse(manual))) return [{key:`${o.id}:${index}`,orderId:o.id,name:item.name,date:manual,days:Math.ceil((Date.parse(manual)-now)/86400000)}];
    const match = item.duration.match(/^(\d+)\s*(ngày|tháng|năm)(?:\s*\/[^+]+)?$/i);
    if (!match) return [];
    const date = new Date(o.deliveredAt!); const n = Number(match[1]);
    if (!Number.isFinite(+date) || n <= 0) return [];
    if (match[2] === 'ngày') date.setUTCDate(date.getUTCDate() + n);
    else { const day = date.getUTCDate(); date.setUTCDate(1); date.setUTCMonth(date.getUTCMonth() + n * (match[2] === 'năm' ? 12 : 1)); const last = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth()+1, 0)).getUTCDate(); date.setUTCDate(Math.min(day,last)); }
    return [{ key: `${o.id}:${index}`, orderId:o.id, name:item.name, date:date.toISOString(), days:Math.ceil((+date-now)/86400000) }];
  })).sort((a,b)=>a.days-b.days);
}
