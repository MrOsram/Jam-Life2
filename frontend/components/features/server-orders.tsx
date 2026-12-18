"use client";

/* Customer orders from the backend. The list keeps the Phase 1/2 contract; the
   tracking screen is shared with the demo experience. */

import { useEffect, useState } from "react";
import Link from "next/link";
import { Ic } from "@/components/icons";
import { useAuth } from "@/lib/auth";
import { ApiError, apiFetch } from "@/lib/api";
import { useMyOrders, type OrderRow } from "@/lib/commerce";
import { fa, fmtDate, tomanT } from "@/lib/format";
import { OrderTracking } from "@/components/features/order-tracking";

const ACTIVE = ["placed", "accepted", "preparing", "ready", "sent"];
const LABELS: Record<string, { short: string; cls: string }> = {
  placed: { short: "ثبت شده", cls: "blue" },
  accepted: { short: "تأیید شده", cls: "violet" },
  preparing: { short: "در آماده‌سازی", cls: "amber" },
  ready: { short: "آماده تحویل", cls: "green" },
  sent: { short: "ارسال شده", cls: "blue" },
  done: { short: "تحویل شده", cls: "green" },
  rejected: { short: "رد شده", cls: "red" },
  canceled: { short: "لغو شده", cls: "gray" },
  refunded: { short: "مرجوع", cls: "gray" },
};

function StatusPill({ status }: { status: string }) {
  const label = LABELS[status] || { short: status, cls: "gray" };
  return <span className={`pill ${label.cls}`}><span className="dot" />{label.short}</span>;
}

export function ServerOrdersPage() {
  const { ready, isAuthenticated } = useAuth();
  const { orders, loading, error, refresh } = useMyOrders();

  if (!ready || loading) return <div className="container" style={{ minHeight: "40vh" }} />;
  if (!isAuthenticated) {
    return (
      <div className="container" style={{ maxWidth: 880 }}>
        <div className="page-title"><h1>سفارش‌های من</h1></div>
        <div className="card">
          <div className="empty">
            <div className="e-ic"><Ic n="lock" /></div>
            <b>برای دیدن سفارش‌ها وارد شوید</b>
            <div style={{ marginTop: 16 }}><Link href="/login?next=/orders" className="btn btn-primary">ورود</Link></div>
          </div>
        </div>
      </div>
    );
  }

  const active = orders.filter((order) => ACTIVE.includes(order.status));
  const past = orders.filter((order) => !ACTIVE.includes(order.status));
  const row = (order: OrderRow) => (
    <Link key={order.number} href={`/order/${order.number}`} className="order-row">
      <span className="lg tone tone-restaurant"><span className="brand-monogram">{order.business_name.slice(0, 2)}</span></span>
      <div style={{ minWidth: 0 }}>
        <b>{order.business_name}</b>
        <div className="muted ellipsis" style={{ fontSize: 14 }}>
          {order.items.map((item) => `${fa(item.quantity)}× ${item.name}`).join("، ")}
        </div>
        <div className="faint tnum" style={{ fontSize: 14 }}>
          {fmtDate(order.created_at)} · {order.mode === "pickup" ? "تحویل حضوری" : "ارسال"} · {order.number}
        </div>
      </div>
      <div style={{ textAlign: "left", display: "flex", flexDirection: "column", gap: 6, alignItems: "flex-end" }}>
        <StatusPill status={order.status} />
        <b className="tnum">{tomanT(order.total_toman)}</b>
      </div>
    </Link>
  );

  return (
    <div className="container" style={{ maxWidth: 880 }}>
      <div className="page-title"><h1>سفارش‌های من</h1></div>
      {error ? (
        <div className="card"><div className="empty"><b>دریافت سفارش‌ها ناموفق بود</b><div style={{ fontSize: 14 }}>{error}</div><button className="btn btn-soft" onClick={refresh}>تلاش دوباره</button></div></div>
      ) : !orders.length ? (
        <div className="card"><div className="empty"><div className="e-ic"><Ic n="list" /></div><b>هنوز سفارشی ثبت نکرده‌اید</b><div style={{ marginTop: 16 }}><Link href="/" className="btn btn-primary">شروع خرید</Link></div></div></div>
      ) : (
        <>
          {active.length > 0 && <><h2 style={{ fontSize: 16, margin: "20px 0 10px" }}>سفارش‌های فعال</h2><div className="card">{active.map(row)}</div></>}
          {past.length > 0 && <><h2 style={{ fontSize: 16, margin: "24px 0 10px" }}>سفارش‌های قبلی</h2><div className="card">{past.map(row)}</div></>}
        </>
      )}
    </div>
  );
}

export function ServerOrderTracking({ orderId }: { orderId: string }) {
  const { ready, isAuthenticated } = useAuth();
  const [order, setOrder] = useState<OrderRow | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [revision, setRevision] = useState(0);
  const [isNew, setIsNew] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setIsNew(new URLSearchParams(window.location.search).get("new") === "1");
    }
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    setError("");
    apiFetch<OrderRow>(`/commerce/orders/${encodeURIComponent(orderId)}/`)
      .then((res) => { if (active) setOrder(res); })
      .catch((err) => {
        if (active) setError(err instanceof ApiError && err.status === 404 ? "سفارش پیدا نشد." : err instanceof Error ? err.message : "دریافت سفارش ناموفق بود.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [ready, isAuthenticated, orderId, revision]);

  if (!ready || loading) return <div className="container" style={{ minHeight: "40vh" }} />;
  if (!isAuthenticated) {
    return (
      <div className="container">
        <div className="card" style={{ marginTop: 32 }}>
          <div className="empty">
            <b>برای دیدن سفارش وارد شوید</b>
            <div style={{ marginTop: 16 }}>
              <Link href={`/login?next=/order/${encodeURIComponent(orderId)}`} className="btn btn-primary">ورود</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (error || !order) {
    return (
      <div className="container">
        <div className="card" style={{ marginTop: 32 }}>
          <div className="empty">
            <div className="e-ic"><Ic n="alert" /></div>
            <b>{error || "سفارش پیدا نشد"}</b>
            <div style={{ marginTop: 16 }}><Link href="/orders" className="btn btn-soft">سفارش‌های من</Link></div>
          </div>
        </div>
      </div>
    );
  }

  const history = order.history || [];
  const paymentLabel =
    order.payment_method === "online"
      ? order.payment_state === "paid"
        ? "پرداخت آنلاین (تأییدشده)"
        : order.payment_state === "refunded"
          ? "پرداخت آنلاین (مرجوع)"
          : "در انتظار پرداخت آنلاین"
      : order.mode === "pickup"
        ? "پرداخت در فروشگاه"
        : "پرداخت هنگام تحویل";

  return (
    <OrderTracking
      isNew={isNew}
      order={{
        number: order.number,
        mode: order.mode,
        status: order.status,
        placedAt: order.created_at,
        businessName: order.business_name,
        items: order.items.map((item) => ({
          key: String(item.id),
          name: item.name,
          qty: item.quantity,
          unitPrice: item.unit_price_toman,
        })),
        totals: {
          items: order.subtotal_toman,
          discount: 0,
          delivery: order.delivery_fee_toman,
          total: order.total_toman,
        },
        history: history.map((entry) => ({ status: entry.status, at: entry.at })),
        addressText: order.address_text,
        note: order.note,
        paymentLabel,
        preferredTime: order.preferred_time || undefined,
      }}
      actions={{
        canCancel: false,
        cancelNote:
          "لغو سفارش از این صفحه هنوز به سرور وصل نیست؛ برای لغو با فروشگاه تماس بگیرید.",
        onRefresh: () => setRevision((value) => value + 1),
      }}
    />
  );
}
