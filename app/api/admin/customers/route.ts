import { NextResponse } from "next/server";
import { listCustomers } from "@/lib/redis";

function auth(req: Request) {
  return !!process.env.ADMIN_PASSWORD && req.headers.get("x-admin-password") === process.env.ADMIN_PASSWORD;
}

export async function GET(req: Request) {
  if (!auth(req)) return NextResponse.json({ error: "Không có quyền" }, { status: 401 });
  try {
    const customers = await listCustomers();
    return NextResponse.json({
      customers: customers.map((c) => ({
        id: c.id,
        name: c.name,
        contact: c.contact,
        email: c.email,
        createdAt: c.createdAt,
      })),
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Lỗi tải danh sách khách" }, { status: 500 });
  }
}
