import { NextResponse as R } from "next/server";
import { getCustomerFromToken, redis, saveOrder } from "@/lib/redis";
import { careOrder, warranty, type Warranty } from "@/lib/care";

function norm(c: string) {
  return c.replace(/\s+/g, "").toLowerCase();
}

async function authorized(req: Request, id: string) {
  const token = req.headers.get("x-customer-token") || "";
  const c = await getCustomerFromToken(token);
  if (!c) return { ok: false as const, error: "Chưa đăng nhập hoặc phiên hết hạn", status: 401 };
  const o = await careOrder(id);
  if (!o) return { ok: false as const, error: "Không tìm thấy đơn", status: 404 };
  if (o.status !== "delivered") {
    return { ok: false as const, error: "Chỉ bảo hành đơn đã giao", status: 403 };
  }
  const byId = o.customerId === c.id;
  const byContact = norm(o.customerContact || "") === norm(c.contact);
  if (!byId && !byContact) {
    return {
      ok: false as const,
      error: "Đơn không thuộc tài khoản này (SĐT/Zalo không khớp).",
      status: 403,
    };
  }
  if (!o.customerId && byContact) {
    await saveOrder({ ...o, customerId: c.id });
  }
  return { ok: true as const, customer: c, order: o };
}

export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("id") || "";
  if (!id) return R.json({ error: "Thiếu id đơn" }, { status: 400 });
  const a = await authorized(req, id);
  if (!a.ok) return R.json({ error: a.error }, { status: a.status });
  return R.json({ ticket: await warranty(id) });
}

export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  const id = String(b?.id || "");
  if (!id) return R.json({ error: "Thiếu id đơn" }, { status: 400 });
  const a = await authorized(req, id);
  if (!a.ok) return R.json({ error: a.error }, { status: a.status });
  if (!redis) return R.json({ error: "Redis chưa cấu hình" }, { status: 503 });
  const message = typeof b?.message === "string" ? b.message.trim() : "";
  if (message.length < 10 || message.length > 1000) {
    return R.json({ error: "Mô tả từ 10 đến 1000 ký tự" }, { status: 400 });
  }
  const now = new Date().toISOString();
  const ticket: Warranty = {
    orderId: id,
    message,
    status: "open",
    reply: "",
    createdAt: now,
    updatedAt: now,
  };
  const saved = await redis.set(`care:warranty:${id}`, ticket, { nx: true });
  if (!saved) return R.json({ error: "Đơn đã có yêu cầu bảo hành" }, { status: 409 });
  return R.json({ ticket });
}
