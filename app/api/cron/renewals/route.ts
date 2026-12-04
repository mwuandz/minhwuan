import { NextResponse as R } from 'next/server';
import { redis,listAllOrders } from '@/lib/redis';
import { withExpiry } from '@/lib/care';
import { renewals } from '@/lib/renewals';
import { sendTelegramMessage } from '@/lib/telegram';
export const dynamic='force-dynamic';
export async function GET(req:Request){if(!process.env.CRON_SECRET||req.headers.get('authorization')!==`Bearer ${process.env.CRON_SECRET}`)return R.json({error:'Unauthorized'},{status:401}); if(!redis||!process.env.TELEGRAM_BOT_TOKEN||!process.env.TELEGRAM_CHAT_ID)return R.json({error:'Missing Redis or Telegram configuration'},{status:503}); const day=new Date(Date.now()+7*3600000).toISOString().slice(0,10); const rows=renewals(await Promise.all((await listAllOrders()).map(withExpiry))).filter(r=>r.days>=0&&r.days<=7); let sent=0,failed=0; for(const r of rows){const key=`care:reminder:${day}:${r.key}`; if(!await redis.set(key,'claimed',{nx:true,ex:172800}))continue; try{await sendTelegramMessage(`Nhắc gia hạn: ${r.name.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]!))}\nĐơn: ${r.orderId.replace(/[^a-zA-Z0-9_-]/g,'')}\nCòn ${r.days} ngày`);sent++;}catch{await redis.del(key);failed++;}} return R.json({sent,failed},{status:failed?502:200});}
