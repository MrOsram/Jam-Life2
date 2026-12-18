"use client";
/* سفارش‌های فروشنده — سه ستون «جدید / در آماده‌سازی / آماده»
   در موبایل به تب تبدیل می‌شود. همهٔ گذارهای معتبر همان گذارهای سرور
   هستند و وضعیت نهایی همیشه از پاسخ سرور خوانده می‌شود. */

import { useEffect, useRef, useState } from "react";
import PanelShell, { PTop, EmptyBlock, usePanelSid } from "@/components/features/panel-page";
import { STATUS } from "@/lib/data";
import { fa, faD, tomanT, ago } from "@/lib/format";
import { useSellerOrders, type OrderRow } from "@/lib/commerce";
import { enableSound, isSoundEnabled, playNewOrderSound } from "@/lib/order-sound";
import Ic from "@/components/icons";

const COLUMNS = [
  { key: "new", label: "جدید", statuses: ["placed"] },
  { key: "preparing", label: "در آماده‌سازی", statuses: ["accepted", "preparing"] },
  { key: "ready", label: "آماده", statuses: ["ready", "sent"] },
] as const;

type ColumnKey = (typeof COLUMNS)[number]["key"];

const PREP_OPTIONS = [10, 20, 30];
const REJECT_REASONS = ["موجودی تمام شده", "فروشگاه بسته است", "خارج از محدودهٔ ارسال", "شلوغی بیش از حد"];

const flowOf = (order: OrderRow) =>
  order.mode === "pickup"
    ? ["placed", "accepted", "preparing", "ready", "done"]
    : ["placed", "accepted", "preparing", "sent", "done"];

const nextOf = (order: OrderRow) => {
  const flow = flowOf(order);
  const index = flow.indexOf(order.status);
  return index >= 0 && index < flow.length - 1 ? flow[index + 1] : undefined;
};

const nextLabel = (next: string | undefined, order: OrderRow) => {
  switch (next) {
    case "accepted": return "تأیید سفارش";
    case "preparing": return "شروع آماده‌سازی";
    case "ready": return "آماده تحویل شد";
    case "sent": return "تحویل به پیک";
    case "done": return order.mode === "pickup" ? "تحویل به مشتری" : "تحویل شد";
    default: return "";
  }
};

function PanelOrdersInner() {
  const { sid } = usePanelSid();
  const { orders, loading, error, refresh, setStatus } = useSellerOrders(sid);
  const [column, setColumn] = useState<ColumnKey>("new");
  const [busy, setBusy] = useState<string | null>(null);
  const [actionError, setActionError] = useState("");
  const [soundOn, setSoundOn] = useState(false);
  const [prep, setPrep] = useState<Record<string, number>>({});
  const [reason, setReason] = useState<Record<string, string>>({});
  const [confirmReject, setConfirmReject] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");

  const placedCount = orders.filter((order) => order.status === "placed").length;
  const previousPlaced = useRef<number | null>(null);

  useEffect(() => setSoundOn(isSoundEnabled()), []);

  useEffect(() => {
    if (previousPlaced.current !== null && placedCount > previousPlaced.current) playNewOrderSound();
    previousPlaced.current = placedCount;
  }, [placedCount]);

  /* Light polling so a new order reaches the seller without a manual refresh. */
  useEffect(() => {
    const timer = setInterval(() => { void refresh(); }, 20000);
    return () => clearInterval(timer);
  }, [refresh]);

  const run = async (order: OrderRow, next: string) => {
    /* One transition per order at a time: a second click is ignored while the
       first request is in flight, so the same status is never posted twice. */
    if (busy) return;
    setBusy(order.number);
    setActionError("");
    try {
      await setStatus(order.number, next);
      const label = STATUS[next]?.short || next;
      setAnnouncement(`وضعیت سفارش ${order.number} به «${label}» تغییر کرد.`);
      if (next === "rejected") setConfirmReject(null);
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : "تغییر وضعیت ناموفق بود.");
    } finally {
      setBusy(null);
    }
  };

  const card = (order: OrderRow) => {
    const next = nextOf(order);
    const status = STATUS[order.status] || STATUS.placed;
    const paid = order.payment_state === "paid";
    const isNewOrder = order.status === "placed";
    const cardBusy = busy === order.number;
    return (
      <article
        className={`card pnew-card${isNewOrder ? " is-new" : ""}`}
        key={order.number}
        aria-busy={cardBusy || undefined}
      >
        <div className="pnew-head">
          <b className="tnum">{order.number}</b>
          <span className={`pill ${status.c}`}><span className="dot" />{status.short}</span>
          <span className={`pill ${order.mode === "pickup" ? "green" : "violet"}`}>
            <Ic n={order.mode === "pickup" ? "walk" : "truck"} c="sm" />
            {order.mode === "pickup" ? "حضوری" : "ارسال"}
          </span>
        </div>

        <div className="pnew-meta">
          <span>{order.customer?.name || "مشتری"}</span>
          {order.customer?.phone ? <span className="tnum" dir="ltr">{faD(order.customer.phone)}</span> : null}
          <span>{ago(new Date(order.created_at).getTime())}</span>
        </div>

        <ul className="pnew-items">
          {order.items.map((item) => (
            <li key={item.id}>
              <b className="tnum">{fa(item.quantity)}×</b> {item.name}
              <span className="tnum">{tomanT(item.unit_price_toman * item.quantity)}</span>
            </li>
          ))}
        </ul>

        <div className="pnew-total">
          <span>{order.preferred_time || "در اسرع وقت"}</span>
          <b className="tnum">{tomanT(order.total_toman)}</b>
        </div>

        {order.address_text ? <p className="pnew-address">{order.address_text}</p> : null}
        {order.note ? (
          <div className="notice amber" style={{ padding: "8px 12px", marginTop: 8 }}>
            <Ic n="info" c="sm" /><span>{order.note}</span>
          </div>
        ) : null}

        <div className="pnew-payment">
          {paid ? <span className="pill gray">پرداخت ثبت‌شده</span> : null}
          {!paid && order.payment_method === "online" ? <span className="pill amber">در انتظار پرداخت آنلاین</span> : null}
          {!paid && order.payment_method === "offline" ? <span className="pill amber">پرداخت هنگام تحویل</span> : null}
        </div>

        {isNewOrder ? (
          <div className="pnew-prep">
            <span>زمان آماده‌سازی اعلامی</span>
            <div className="chips">
              {PREP_OPTIONS.map((minutes) => (
                <button
                  key={minutes}
                  type="button"
                  className={`chip${prep[order.number] === minutes ? " on" : ""}`}
                  aria-pressed={prep[order.number] === minutes}
                  onClick={() => setPrep((current) => ({ ...current, [order.number]: minutes }))}
                >
                  {fa(minutes)} دقیقه
                </button>
              ))}
            </div>
            <span className="hint">زمان اعلامی فقط در همین صفحه نمایش داده می‌شود و به سرور ارسال نمی‌شود.</span>
          </div>
        ) : null}

        {isNewOrder ? (
          <details className="pnew-reject">
            <summary>دلیل رد سفارش</summary>
            <div className="chips">
              {REJECT_REASONS.map((text) => (
                <button
                  key={text}
                  type="button"
                  className={`chip${reason[order.number] === text ? " on" : ""}`}
                  aria-pressed={reason[order.number] === text}
                  onClick={() => setReason((current) => ({ ...current, [order.number]: text }))}
                >
                  {text}
                </button>
              ))}
            </div>
            <span className="hint">دلیل رد در بک‌اند ذخیره نمی‌شود؛ فقط گذار «رد شد» ثبت می‌شود.</span>
          </details>
        ) : null}

        <div className="pnew-actions">
          {next ? (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={busy === order.number}
              onClick={() => void run(order, next)}
            >
              <Ic n={STATUS[next]?.icon || "check"} c="sm" />
              {busy === order.number ? "در حال ثبت…" : nextLabel(next, order)}
            </button>
          ) : null}
          {isNewOrder ? (
            confirmReject === order.number ? (
              <>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  disabled={cardBusy}
                  onClick={() => void run(order, "rejected")}
                >
                  {cardBusy ? "در حال ثبت…" : "تأیید رد سفارش"}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setConfirmReject(null)}
                  disabled={cardBusy}
                >
                  انصراف
                </button>
              </>
            ) : (
              <button
                type="button"
                className="btn btn-danger btn-sm"
                disabled={cardBusy}
                onClick={() => setConfirmReject(order.number)}
              >
                رد سفارش
              </button>
            )
          ) : null}
          {order.customer?.phone ? (
            <a href={`tel:${order.customer.phone}`} className="btn btn-ghost btn-sm">
              <Ic n="phone" c="sm" />تماس
            </a>
          ) : null}
        </div>
      </article>
    );
  };

  const closed = orders.filter((order) => ["done", "rejected", "canceled", "refunded"].includes(order.status));

  return (
    <>
      <PTop
        title="سفارش‌ها"
        sub="سفارش جدید را بپذیرید، آماده‌سازی را به‌روز کنید و تحویل را ثبت کنید."
        actions={
          <div className="row" style={{ gap: 8 }}>
            <button
              type="button"
              className={`btn btn-sm ${soundOn ? "btn-soft" : "btn-ghost"}`}
              onClick={() => setSoundOn(enableSound())}
              aria-pressed={soundOn}
            >
              <Ic n="bell" c="sm" />
              {soundOn ? "صدا فعال است" : "فعال‌سازی صدا"}
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => void refresh()} disabled={loading}>
              <Ic n="refresh" c="sm" />به‌روزرسانی
            </button>
          </div>
        }
      />

      {!soundOn ? (
        <p className="hint" style={{ marginTop: -6 }}>
          برای شنیدن صدای سفارش جدید، یک‌بار «فعال‌سازی صدا» را بزنید. صدا خودکار پخش نمی‌شود.
        </p>
      ) : null}

      <p className="sr" role="status" aria-live="polite">{announcement}</p>
      {loading && !orders.length ? <p className="hint">در حال دریافت سفارش‌ها…</p> : null}
      {error ? <p className="c7-error" role="alert">{error}</p> : null}
      {actionError ? <p className="c7-error" role="alert">{actionError}</p> : null}

      <div className="pnl-kanban-tabs" role="tablist" aria-label="ستون سفارش‌ها">
        {COLUMNS.map((item) => {
          const count = orders.filter((order) => (item.statuses as readonly string[]).includes(order.status)).length;
          return (
            <button
              key={item.key}
              type="button"
              role="tab"
              id={`pnl-tab-${item.key}`}
              aria-controls={`pnl-col-${item.key}`}
              aria-selected={column === item.key}
              className={`chip${column === item.key ? " on" : ""}`}
              onClick={() => setColumn(item.key)}
            >
              {item.label} <span className="tnum">{fa(count)}</span>
            </button>
          );
        })}
      </div>

      <div className="pnl-kanban">
        {COLUMNS.map((item) => {
          const list = orders.filter((order) => (item.statuses as readonly string[]).includes(order.status));
          const hidden = column !== item.key;
          return (
            <section
              key={item.key}
              id={`pnl-col-${item.key}`}
              role="tabpanel"
              aria-labelledby={`pnl-tab-${item.key}`}
              className={`card pnl-col${hidden ? " mobile-hidden" : ""}`}
            >
              <h2 id={`pnl-col-${item.key}-title`}>
                {item.label} <span className="tnum">{fa(list.length)}</span>
              </h2>
              <div className="pnl-col-body" aria-busy={loading || undefined}>
                {list.length ? list.map(card) : loading ? (
                  <div className="pnew-card skeleton-card" aria-hidden="true">
                    <span className="sk-line" /><span className="sk-line short" /><span className="sk-line" />
                  </div>
                ) : (
                  <EmptyBlock icon="list" title="سفارشی در این مرحله نیست" desc="سفارش‌های جدید هر ۲۰ ثانیه به‌صورت خودکار به این ستون می‌رسند." />
                )}
              </div>
            </section>
          );
        })}
      </div>

      {closed.length ? (
        <details className="card pad pnl-closed">
          <summary>
            <span>سفارش‌های پایان‌یافته</span>
            <span className="tnum">{fa(closed.length)}</span>
          </summary>
          <div className="pnl-closed-body">
            {closed.map(card)}
          </div>
        </details>
      ) : null}
    </>
  );
}

export default function PanelOrdersPage() {
  return (
    <PanelShell>
      <PanelOrdersInner />
    </PanelShell>
  );
}

