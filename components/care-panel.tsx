'use client';
import { useEffect, useState } from 'react';
import type { Order } from '@/lib/types';
import type { Warranty } from '@/lib/care';

type CustomerOption = { id: string; name: string; contact: string; email?: string };

const input = 'w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent p-2 text-sm';
const button = 'rounded-lg bg-red-700 px-3 py-2 text-sm font-bold text-white disabled:opacity-50';

export function CarePanel({
  orders,
  password,
  refresh,
}: {
  orders: Order[];
  password?: string;
  refresh?: () => void;
}) {
  const [id, setId] = useState('');
  const [ticket, setTicket] = useState<Warranty | null>(null);
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('open');
  const [reply, setReply] = useState('');
  const [index, setIndex] = useState(0);
  const [date, setDate] = useState('');
  const [owner, setOwner] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [customers, setCustomers] = useState<CustomerOption[]>([]);
  const [customerQ, setCustomerQ] = useState('');

  const admin = password !== undefined;
  const eligible = orders.filter((o) => {
    if (admin) return o.status === 'delivered' || o.status === 'paid';
    return o.status === 'delivered';
  });
  const order = orders.find((o) => o.id === id);
  const items = order?.items || [];

  useEffect(() => {
    if (!admin || !password) return;
    (async () => {
      try {
        const r = await fetch('/api/admin/customers', {
          headers: { 'x-admin-password': password },
        });
        const d = await r.json();
        if (r.ok && Array.isArray(d.customers)) setCustomers(d.customers);
      } catch {}
    })();
  }, [admin, password]);

  const filteredCustomers = customers.filter((c) => {
    const q = customerQ.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.contact.toLowerCase().includes(q) ||
      (c.email || '').toLowerCase().includes(q) ||
      c.id.toLowerCase().includes(q)
    );
  });

  async function request(method: string, body?: object, selected = id) {
    if (!selected) {
      setNotice('Chọn đơn trước');
      return;
    }
    setBusy(true);
    setNotice('');
    try {
      const r = await fetch(
        `${admin ? '/api/admin/care' : '/api/care'}?id=${encodeURIComponent(selected)}`,
        {
          method,
          headers: {
            'Content-Type': 'application/json',
            ...(admin
              ? { 'x-admin-password': password! }
              : { 'x-customer-token': localStorage.getItem('mw_customer_token') || '' }),
          },
          ...(body ? { body: JSON.stringify(body) } : {}),
        }
      );
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw Error(d.error || 'Không thể xử lý');
      if (method === 'PUT') {
        setNotice('Đã lưu');
        refresh?.();
      } else {
        setTicket(d.ticket || null);
        setStatus(d.ticket?.status || 'open');
        setReply(d.ticket?.reply || '');
        setLoaded(true);
        if (method === 'POST') setNotice('Đã gửi yêu cầu bảo hành');
      }
    } catch (e) {
      setNotice(e instanceof Error ? e.message : 'Lỗi kết nối');
      setLoaded(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card-surface space-y-3 rounded-xl border border-slate-200 dark:border-slate-700 p-4 mb-4">
      <h2 className="font-bold text-base">
        {admin ? 'Chăm sóc khách hàng · V5' : 'Bảo hành trực tuyến'}
      </h2>

      {eligible.length === 0 ? (
        <p className="text-sm text-slate-500">
          {admin
            ? 'Chưa có đơn paid/delivered. Hãy chuyển trạng thái đơn sang «Đã giao» trong tab Đơn hàng.'
            : 'Chưa có đơn đã giao gắn với tài khoản này. Đơn guest cần Admin gán chủ sở hữu (tab Care → chọn khách).'}
        </p>
      ) : (
        <select
          className={input}
          disabled={busy}
          value={id}
          onChange={(e) => {
            const next = e.target.value;
            setId(next);
            setTicket(null);
            setLoaded(false);
            setIndex(0);
            const found = orders.find((o) => o.id === next);
            setDate(found?.manualExpiry?.['0']?.slice(0, 10) || '');
            setMessage('');
            setOwner('');
            setCustomerQ('');
            if (next) void request('GET', undefined, next);
          }}
        >
          <option value="">Chọn đơn</option>
          {eligible.map((o) => (
            <option key={o.id} value={o.id}>
              {o.id} · {o.productName || o.items?.[0]?.name || '—'} · {o.status}
            </option>
          ))}
        </select>
      )}

      {order && admin && (
        <>
          <h3 className="font-semibold text-sm">Ngày hết hạn thực tế (giờ VN)</h3>
          {items.length > 0 ? (
            <select
              className={input}
              value={index}
              onChange={(e) => {
                const i = Number(e.target.value);
                setIndex(i);
                setDate(order.manualExpiry?.[String(i)]?.slice(0, 10) || '');
              }}
            >
              {items.map((it, i) => (
                <option key={i} value={i}>
                  {it.name} × {it.quantity}
                </option>
              ))}
            </select>
          ) : (
            <p className="text-xs text-slate-500">Đơn không có danh sách items.</p>
          )}
          <input
            aria-label="Ngày hết hạn"
            className={input}
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <button
            type="button"
            className={button}
            disabled={busy || !items.length}
            onClick={() => request('PUT', { id, action: 'expiry', index, date })}
          >
            Lưu ngày (để trống = dùng dự kiến)
          </button>

          {!order.customerId ? (
            <div className="space-y-2 rounded-lg border border-amber-200 dark:border-amber-900/40 bg-amber-50/50 dark:bg-amber-950/20 p-3">
              <p className="text-sm text-amber-800 dark:text-amber-200 font-semibold">
                Đơn chưa gắn tài khoản — chọn khách bên dưới để gán.
              </p>
              <input
                className={input}
                placeholder="Tìm theo tên / SĐT / email / ID..."
                value={customerQ}
                onChange={(e) => setCustomerQ(e.target.value)}
              />
              <select
                className={input}
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                size={Math.min(8, Math.max(3, filteredCustomers.length + 1))}
              >
                <option value="">— Chọn khách hàng —</option>
                {filteredCustomers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} · {c.contact}
                    {c.email ? ` · ${c.email}` : ''} · {c.id.slice(0, 8)}…
                  </option>
                ))}
              </select>
              {customers.length === 0 && (
                <p className="text-xs text-slate-500">Chưa có khách đăng ký, hoặc đang tải danh sách…</p>
              )}
              {customers.length > 0 && filteredCustomers.length === 0 && (
                <p className="text-xs text-slate-500">Không khớp tìm kiếm.</p>
              )}
              <button
                type="button"
                className={button}
                disabled={busy || !owner.trim()}
                onClick={() => request('PUT', { id, action: 'owner', customerId: owner.trim() })}
              >
                Gán chủ sở hữu
              </button>
            </div>
          ) : (
            <p className="text-xs text-slate-500">
              Đã gắn: {order.customerId}
              {(() => {
                const c = customers.find((x) => x.id === order.customerId);
                return c ? ` · ${c.name} · ${c.contact}` : '';
              })()}
            </p>
          )}
        </>
      )}

      {order && loaded &&
        (ticket ? (
          <div className="space-y-2 rounded-lg border border-slate-100 dark:border-slate-800 p-3">
            <p className="text-sm">
              Trạng thái:{' '}
              <b>
                {
                  (
                    {
                      open: 'Chờ xử lý',
                      processing: 'Đang xử lý',
                      resolved: 'Đã xử lý',
                      rejected: 'Từ chối',
                    } as Record<string, string>
                  )[ticket.status]
                }
              </b>
            </p>
            <p className="whitespace-pre-wrap break-words text-sm">{ticket.message}</p>
            <p className="text-sm">Phản hồi: {ticket.reply || 'Chưa có'}</p>
            {admin && (
              <>
                <select className={input} value={status} onChange={(e) => setStatus(e.target.value)}>
                  {['open', 'processing', 'resolved', 'rejected'].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <textarea
                  className={input}
                  maxLength={1000}
                  rows={3}
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder="Phản hồi khách"
                />
                <button
                  type="button"
                  className={button}
                  disabled={busy}
                  onClick={async () => {
                    await request('PUT', { id, action: 'ticket', status, reply });
                    await request('GET');
                  }}
                >
                  Cập nhật bảo hành
                </button>
              </>
            )}
          </div>
        ) : admin ? (
          <p className="text-sm text-slate-500">Chưa có yêu cầu bảo hành từ khách cho đơn này.</p>
        ) : (
          <>
            <textarea
              className={input}
              placeholder="Mô tả lỗi (không nhập mật khẩu hoặc OTP)"
              maxLength={1000}
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <button
              type="button"
              className={button}
              disabled={busy || message.trim().length < 10}
              onClick={() => request('POST', { id, message })}
            >
              Gửi yêu cầu bảo hành
            </button>
          </>
        ))}

      <p role="status" className="text-sm text-slate-600 dark:text-slate-300">
        {busy ? 'Đang xử lý…' : notice}
      </p>
    </section>
  );
}

export const AdminCare = CarePanel;
