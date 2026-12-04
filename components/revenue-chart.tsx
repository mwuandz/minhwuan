'use client';
import { useState } from 'react';
import type { Order } from '@/lib/types';
import { formatMoney } from '@/lib/money';
export function RevenueChart({orders}:{orders:Order[]}) {
 const [period,setPeriod]=useState(7);
 const day=(d:Date)=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);
 const rows=Array.from({length:period},(_,i)=>{const date=day(new Date(Date.now()-(period-1-i)*86400000)); return {date,amount:orders.filter(o=>(o.status==='paid'||o.status==='delivered')&&o.paidAt&&day(new Date(o.paidAt))===date).reduce((s,o)=>s+o.amount,0)};});
 const max=Math.max(1,...rows.map(r=>r.amount));
 return <section className="card-surface p-5"><div className="flex justify-between items-center"><h2 className="font-black">Doanh thu theo ngày (GMT+7)</h2><select value={period} onChange={e=>setPeriod(Number(e.target.value))} className="border rounded p-2 dark:bg-slate-800"><option value={7}>7 ngày</option><option value={30}>30 ngày</option></select></div><p className="my-3 text-xl font-bold">{formatMoney(rows.reduce((s,r)=>s+r.amount,0))}</p><div className="overflow-x-auto"><div className="flex items-end gap-2 h-48" style={{minWidth:period*24}}>{rows.map(r=><div key={r.date} className="flex-1 flex flex-col justify-end h-full text-center" title={`${r.date}: ${formatMoney(r.amount)}`}><div className="bg-emerald-600 rounded-t" style={{height:`${r.amount/max*85}%`,minHeight:r.amount?3:1}}/><span className="text-[10px]">{r.date.slice(-2)}</span></div>)}</div></div><p className="text-xs text-slate-500 mt-3">Chỉ tính đơn đã thanh toán có ngày paidAt; không phải lợi nhuận.</p></section>;
}
