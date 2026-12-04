import { NextRequest, NextResponse } from "next/server";
import { claimOrdersByContact, getCustomerFromToken, listAllOrders } from "@/lib/redis";
import { withExpiry } from "@/lib/care";

function norm(c: string) {
  return c.replace(/\s+/g, "").toLowerCase();
}

export async function GET(req: NextRequest) {
  try {
    const token =
      req.headers.get("x-customer-token") ||
      req.nextUrl.searchParams.get("token") ||
      "";

    if (!token) {
      return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
    }

    const customer = await getCustomerFromToken(token);
    if (!customer) {
      return NextResponse.json({ error: "Phiên đăng nhập hết hạn" }, { status: 401 });
    }

    // Tự nhận đơn cũ trùng SĐT
    await claimOrdersByContact(customer.id, customer.contact);

    const contactKey = norm(customer.contact);
    const orders = (await listAllOrders()).filter(
      (o) =>
        o.customerId === customer.id ||
        (!o.customerId && norm(o.customerContact || "") === contactKey)
    );
    const sorted = orders.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return NextResponse.json({ orders: await Promise.all(sorted.map(withExpiry)) });
  } catch (err) {
    console.error("My orders error:", err);
    return NextResponse.json({ error: "Lỗi tải đơn hàng" }, { status: 500 });
  }
}
