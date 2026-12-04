import { NextResponse as R } from 'next/server';
import { redis, getCustomerById, saveOrder } from '@/lib/redis';
import { careOrder, warranty, validDate } from '@/lib/care';
function auth(req:Request){return !!process.env.ADMIN_PASSWORD && req.headers.get('x-admin-password')===process.env.ADMIN_PASSWORD;}
export async function GET(req:Request){if(!auth(req))return R.json({error:'Không có quyền'},{status:401}); return R.json({ticket:await warranty(new URL(req.url).searchParams.get('id')||'')});}
export async function PUT(req:Request){if(!auth(req))return R.json({error:'Không có quyền'},{status:401}); if(!redis)return R.json({error:'Redis chưa cấu hình'},{status:503}); const b=await req.json().catch(()=>null); const o=await careOrder(String(b?.id||'')); if(!o||o.status!=='delivered')return R.json({error:'Đơn chưa giao hoặc không tồn tại'},{status:400});
if(b.action==='expiry'){if(!Number.isInteger(b.index)||!o.items[b.index]||!(b.date===''||validDate(b.date)))return R.json({error:'Ngày hoặc sản phẩm không hợp lệ'},{status:400}); if(b.date==='')await redis.hdel(`care:expiry:${o.id}`,String(b.index)); else await redis.hset(`care:expiry:${o.id}`,{[String(b.index)]:`${b.date}T16:59:59.999Z`});}
else if(b.action==='ticket'){const t=await warranty(o.id); if(!t||!['open','processing','resolved','rejected'].includes(b.status)||typeof b.reply!=='string'||b.reply.length>1000)return R.json({error:'Yêu cầu không hợp lệ'},{status:400}); await redis.set(`care:warranty:${o.id}`,{...t,status:b.status,reply:b.reply,updatedAt:new Date().toISOString()});}
else if(b.action==='owner'){const c=await getCustomerById(String(b.customerId||'')); if(!c)return R.json({error:'Không tìm thấy tài khoản'},{status:404}); if(o.customerId)return R.json({error:'Đơn đã có chủ sở hữu'},{status:409}); await saveOrder({...o,customerId:c.id});}
else return R.json({error:'Thao tác không hợp lệ'},{status:400}); return R.json({ok:true});}
