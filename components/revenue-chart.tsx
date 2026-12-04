'use client';
import { useState } from 'react';
import type { Order } from '@/lib/types';
import { formatMoney } from '@/lib/money';
export function RevenueChart({orders}:{orders:Order[]}) {
 const [period,setPeriod]=useState<'7'|'30'|'all'>('30');
 const days=period==='7'?7:period==='30'?30:9999;
 const now=Date.now();
 const paid=orders.filter(o=>(o.status==='paid'||o.status==='delivered') && (now-new Date(o.createdAt).getTime())/(864e5)<=days);
 const total=paid.reduce((s,o)=>s+(o.amount||0),0);
 const byDay=new Map<string,number>();
 for(const o of paid){const d=new Date(o.createdAt).toLocaleDateString('vi-VN');byDay.set(d,(byDay.get(d)||0)+(o.amount||0));}
 const entries=[...byDay.entries()].slice(-14);
 const max=Math.max(1,...entries.map(([,v])=>v));
 return <div className="card-surface rounded-2xl border p-4 space-y-3">
  <div className="flex items-center justify-between gap-2 flex-wrap">
   <h3 className="font-black">Doanh thu</h3>
   <div className="flex gap-1">{(['7','30','all'] as const).map(p=><button key={p} type="button" onClick={()=>setPeriod(p)} className={`rounded-lg px-2.5 py-1 text-xs font-bold ${period===p?'bg-red-600 text-white':'border'}`}>{p==='all'?'Tất cả':p+' ngày'}</button>)}</div>
  </div>
  <div className="text-2xl font-black text-red-600">{formatMoney(total)}</div>
  <div className="flex items-end gap-1 h-24">{entries.map(([d,v])=><div key={d} className="flex-1 flex flex-col items-center gap-1" title={`${d}: ${formatMoney(v)}`}><div className="w-full rounded-t bg-gradient-to-t from-red-600 to-amber-400" style={{height:`${Math.max(4,(v/max)*100)}%`}}/><span className="text-[9px] text-slate-400 truncate w-full text-center">{d.split('/')[0]}</span></div>)}</div>
  <p className="text-xs text-slate-500">{paid.length} đơn đã thanh toán</p>
 </div>;
}
