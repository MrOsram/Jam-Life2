"use client";

/* Customer order tracking. One presentational component serves both the demo
   (localStorage) and the server orders; the status machine stays at the backend
   and the stage order reuses FLOW/STATUS. */

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Ic } from "@/components/icons";
import { STATUS } from "@/lib/data";
import { fa, faD, fmtDate, fmtTime, tomanT } from "@/lib/format";
import {
  canCustomerCancel,
  etaText,
  isFailedStatus,
  pickupCode,
  progressPercent,
  stages,
  timelineEntries,
} from "@/lib/order-tracking";

export type TrackingItem = { key: string; name: string; qty: number; unitPrice: number };

export type TrackingModel = {
  number: string;
  mode: "delivery" | "pickup";
  status: string;
  placedAt: string | number;
  businessName: string;
  businessHref?: string;
  businessAddress?: string;
  businessPhone?: string;
  items: TrackingItem[];
  totals: { items: number; discount: number; delivery: number; total: number; code?: string };
  history: { status: string; at: string | number }[];
  addressText?: string;
  note?: string;
  paymentLabel: string;
  preferredTime?: string;
  customerName?: string;
  courier?: { name: string; vehicle?: string; phone?: string };
};

export type TrackingActions = {
  onCancel?: () => void;
  canCancel?: boolean;
  onReorder?: () => void;
  cancelBusy?: boolean;
  cancelError?: string;
  cancelNote?: string;
  onRefresh?: () => void;
};

const RATINGS_KEY = "jam.orderRatings.v1";
const REASON_CHIPS = ["غذا خوب بود", "بسته‌بندی مناسب", "ارسال سریع", "همه‌چیز درست بود"];

type Rating = { stars: number; reasons: string[] };

function readRating(orderNumber: string): Rating | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(RATINGS_KEY);
    if (!raw) return null;
    const all = JSON.parse(raw) as Record<string, Rating>;
    return all[orderNumber] ?? null;
  } catch {
    return null;
  }
}

function writeRating(orderNumber: string, rating: Rating): void {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(RATINGS_KEY);
    const all = raw ? (JSON.parse(raw) as Record<string, Rating>) : {};
    all[orderNumber] = rating;
    window.localStorage.setItem(RATINGS_KEY, JSON.stringify(all));
  } catch {
    /* ignore */
  }
}

/* ----------------------------- schematic map ----------------------------- */

function SchematicMap({ status, mode }: { status: string; mode: "delivery" | "pickup" }) {
  const percent = progressPercent(status, mode);
  const x = 288 - (percent / 100) * 256;
  const y = 78 - Math.sin((percent / 100) * Math.PI) * 30;
  return (
    <figure className="trk-map" aria-label="نمایش شماتیک مسیر سفارش؛ ردیابی موقعیت واقعی نیست">
      <svg viewBox="0 0 320 120" role="img" aria-hidden="true">
        <path className="trk-map-road" d="M288 78 C 224 18, 132 118, 32 52" />
        <path className="trk-map-progress" d="M288 78 C 224 18, 132 118, 32 52" pathLength={100} strokeDasharray={`${percent} 100`} />
        <circle cx="288" cy="78" r="6" className="trk-map-store" />
        <circle cx="32" cy="52" r="6" className="trk-map-home" />
        <circle cx={x} cy={y} r="7" className="trk-map-marker" />
      </svg>
      <figcaption>
        <span className="trk-map-badge">نمایشی</span>
        مسیر شماتیک از فروشگاه تا مشتری؛ موقعیت واقعی پیک ردیابی نمی‌شود.
      </figcaption>
    </figure>
  );
}

/* ------------------------------- rating ---------------------------------- */

function DeliveredRating({ orderNumber }: { orderNumber: string }) {
  const [stars, setStars] = useState(0);
  const [reasons, setReasons] = useState<string[]>([]);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const stored = readRating(orderNumber);
    if (stored) {
      setStars(stored.stars);
      setReasons(stored.reasons);
      setSaved(true);
    }
  }, [orderNumber]);

  const toggle = (chip: string) =>
    setReasons((current) => (current.includes(chip) ? current.filter((item) => item !== chip) : [...current, chip]));

  return (
    <section className="card pad trk-rating" aria-labelledby="trk-rating-title">
      <h2 id="trk-rating-title">تجربهٔ این سفارش چطور بود؟</h2>
      <div className="trk-stars" role="group" aria-label="امتیاز از ۱ تا ۵">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            className={value <= stars ? "on" : ""}
            aria-label={`${fa(value)} ستاره`}
            aria-pressed={value <= stars}
            onClick={() => setStars(value)}
          >
            <Ic n="star" />
          </button>
        ))}
      </div>
      <div className="chips" style={{ marginTop: 10 }}>
        {REASON_CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            className={`chip${reasons.includes(chip) ? " on" : ""}`}
            aria-pressed={reasons.includes(chip)}
            onClick={() => toggle(chip)}
          >
            {chip}
          </button>
        ))}
      </div>
      <div className="row" style={{ marginTop: 12, gap: 10, flexWrap: "wrap" }}>
        <button
          type="button"
          className="btn btn-soft btn-sm"
          disabled={!stars}
          onClick={() => {
            writeRating(orderNumber, { stars, reasons });
            setSaved(true);
          }}
        >
          <Ic n="check" c="sm" /> ثبت امتیاز
        </button>
        <span className="hint" role="status">
          {saved ? "امتیاز در همین مرورگر ذخیره شد؛ ثبت امتیاز در سرور هنوز فعال نیست." : "ثبت امتیاز در سرور هنوز فعال نیست؛ امتیاز فقط در این مرورگر نگه داشته می‌شود."}
        </span>
      </div>
    </section>
  );
}

/* ------------------------------ tracking --------------------------------- */

export function OrderTracking({
  order,
  actions,
  isNew = false,
}: {
  order: TrackingModel;
  actions?: TrackingActions;
  isNew?: boolean;
}) {
  const status = STATUS[order.status];
  const failed = isFailedStatus(order.status);
  const active = !failed && order.status !== "done";
  const flowStages = stages(order.status, order.mode);
  const history = useMemo(() => timelineEntries(order.history), [order.history]);
  const percent = progressPercent(order.status, order.mode);
  const code = pickupCode(order.number);
  const count = order.items.reduce((sum, item) => sum + item.qty, 0);
  const showPickupCode = order.mode === "pickup" && ["accepted", "preparing", "ready"].includes(order.status);
  const eta = etaText({ status: order.status, mode: order.mode, preferredTime: order.preferredTime });
  const canCancel = actions?.onCancel && canCustomerCancel(order.status, actions.canCancel !== false);

  return (
    <div className="container" style={{ maxWidth: 960 }}>
      <div className="crumbs">
        <Link href="/" className="ui-tap-link">خانه</Link>
        <Ic n="chevL" c="sm" />
        <Link href="/orders" className="ui-tap-link">سفارش‌ها</Link>
        <Ic n="chevL" c="sm" />
        <span className="tnum">{order.number}</span>
      </div>

      {isNew ? (
        <div className="notice green" style={{ marginTop: 16 }} role="status">
          <Ic n="check" />
          <span><b>سفارش ثبت شد.</b> کد پیگیری: <b className="tnum">{order.number}</b></span>
        </div>
      ) : null}

      {/* Hero */}
      <section className="card trk-hero" aria-labelledby="trk-status-title">
        <div className="trk-hero-main" aria-live="polite">
          <span className={`pill ${status?.c ?? "gray"}`}>
            <span className="dot" />
            {status?.short ?? order.status}
          </span>
          <h1 id="trk-status-title">{status?.t ?? "وضعیت نامشخص"}</h1>
          <p className="trk-hero-text">
            {order.status === "placed" && "سفارش شما برای فروشگاه ارسال شد. معمولاً ظرف چند دقیقه تأیید می‌شود."}
            {order.status === "accepted" && "فروشگاه سفارش شما را پذیرفت و به‌زودی آماده‌سازی شروع می‌شود."}
            {order.status === "preparing" && "سفارش در حال آماده‌سازی است."}
            {order.status === "ready" && "سفارش آماده است! به فروشگاه مراجعه کنید و کد تحویل را اعلام کنید."}
            {order.status === "sent" && "سفارش تحویل پیک شده و در راه است."}
            {order.status === "done" && "سفارش تحویل شد. نوش جان!"}
            {order.status === "rejected" && "فروشگاه امکان انجام این سفارش را نداشت."}
            {order.status === "canceled" && "این سفارش لغو شده است."}
            {order.status === "refunded" && "این سفارش مرجوع شده است."}
          </p>
          <div className="trk-eta">
            <Ic n="clock" c="sm" />
            <span>{eta}</span>
            <span className="faint">· {order.mode === "pickup" ? "تحویل حضوری" : "ارسال به محل"}</span>
          </div>
        </div>
        <div className="trk-hero-mark" aria-hidden="true">
          <span className="brand-monogram">{order.businessName.slice(0, 2)}</span>
        </div>
      </section>

      {showPickupCode ? (
        <section className="card pad trk-code" aria-labelledby="trk-code-title">
          <b id="trk-code-title">کد تحویل سفارش</b>
          <p className="hint" style={{ margin: "4px 0 0" }}>این کد را هنگام تحویل به فروشنده اعلام کنید.</p>
          <div className="pickup-code" aria-label={`کد تحویل ${code.split("").join(" ")}`}>
            {code.split("").map((digit, index) => <span key={index}>{faD(digit)}</span>)}
          </div>
          {order.businessAddress ? (
            <a
              className="btn btn-soft btn-sm"
              target="_blank"
              rel="noopener"
              href={`https://www.google.com/maps/search/${encodeURIComponent(order.businessAddress)}`}
            >
              <Ic n="nav" c="sm" />مسیریابی تا فروشگاه
            </a>
          ) : null}
        </section>
      ) : null}

      {failed ? (
        <section className={`card pad trk-failed ${order.status}`} aria-live="polite">
          <h2>
            <Ic n={order.status === "refunded" ? "refresh" : "ban"} c="sm" />
            {order.status === "rejected" ? "این سفارش پذیرفته نشد" : order.status === "canceled" ? "این سفارش لغو شد" : "این سفارش مرجوع شد"}
          </h2>
          <p>
            {order.status === "rejected"
              ? "مبلغی از شما دریافت نشده است؛ می‌توانید سفارش را دوباره ثبت کنید یا فروشگاه دیگری را انتخاب کنید."
              : order.status === "canceled"
                ? "سفارش پیش از آماده‌سازی لغو شد. اگر پرداختی انجام شده باشد، وضعیت بازگشت وجه را از فروشگاه پیگیری کنید."
                : "مرجوعی این سفارش ثبت شده است. وضعیت بازگشت وجه را از فروشگاه پیگیری کنید."}
          </p>
          <div className="row" style={{ gap: 10, flexWrap: "wrap", marginTop: 10 }}>
            {actions?.onReorder ? (
              <button type="button" className="btn btn-primary btn-sm" onClick={actions.onReorder}>
                <Ic n="refresh" c="sm" />سفارش مجدد
              </button>
            ) : null}
            {order.businessPhone ? (
              <a href={`tel:${order.businessPhone}`} className="btn btn-ghost btn-sm">
                <Ic n="phone" c="sm" />تماس با فروشگاه
              </a>
            ) : null}
          </div>
        </section>
      ) : (
        <>
          {/* Segmented progress */}
          <section className="card pad trk-progress-card" aria-labelledby="trk-progress-title">
            <div className="row" style={{ justifyContent: "space-between", gap: 10 }}>
              <h2 id="trk-progress-title" style={{ margin: 0 }}>مراحل سفارش</h2>
              <span className="faint tnum">{fa(percent)}٪</span>
            </div>
            <ol className="trk-progress" aria-label="مراحل سفارش">
              {flowStages.map((stage) => (
                <li
                  key={stage.status}
                  className={`trk-step ${stage.state}`}
                  aria-current={stage.state === "current" ? "step" : undefined}
                >
                  <span className="trk-step-dot">
                    {stage.state === "done" ? <Ic n="check" c="sm" /> : null}
                  </span>
                  <span className="trk-step-label">{stage.short}</span>
                </li>
              ))}
            </ol>
            <SchematicMap status={order.status} mode={order.mode} />
          </section>

          {/* Courier: only with real courier data */}
          {order.mode === "delivery" && order.courier ? (
            <section className="card pad trk-courier" aria-labelledby="trk-courier-title">
              <h2 id="trk-courier-title">پیک سفارش</h2>
              <div className="row" style={{ gap: 12 }}>
                <span className="oi"><Ic n="truck" /></span>
                <div className="grow">
                  <b>{order.courier.name}</b>
                  {order.courier.vehicle ? <div className="hint">{order.courier.vehicle}</div> : null}
                </div>
                {order.courier.phone ? (
                  <a className="btn btn-soft btn-sm" href={`tel:${order.courier.phone}`}>
                    <Ic n="phone" c="sm" />تماس
                  </a>
                ) : null}
              </div>
            </section>
          ) : null}
        </>
      )}

      <div className="co2-layout" style={{ marginTop: 16 }}>
        <div>
          {/* Timeline */}
          <section className="card pad" aria-labelledby="trk-timeline-title" aria-live="polite">
            <h2 id="trk-timeline-title">خط زمان</h2>
            {history.length ? (
              <ol className="trk-timeline">
                {history.map((entry) => (
                  <li key={`${entry.status}-${String(entry.at)}`}>
                    <span className="trk-timeline-dot" aria-hidden="true" />
                    <div>
                      <b>{STATUS[entry.status]?.t ?? entry.status}</b>
                      <div className="faint tnum">{fmtTime(entry.at)} · {fmtDate(entry.at)}</div>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="hint" style={{ margin: 0 }}>
                هنوز رویدادی از سرور ثبت نشده است؛ زمان ثبت سفارش: <span className="tnum">{fmtTime(order.placedAt)} · {fmtDate(order.placedAt)}</span>
              </p>
            )}
          </section>

          {/* Details accordion */}
          <details className="card pad trk-details">
            <summary>
              <span>جزئیات سفارش</span>
              <Ic n="chevL" c="sm" />
            </summary>
            <div className="trk-details-body">
              <div className="cart-head">
                <h3>اقلام</h3>
                <span className="faint tnum" style={{ fontSize: 14 }}>{fa(count)} کالا</span>
              </div>
              <div>
                {order.items.map((item) => (
                  <div className="c-row" key={item.key}>
                    <span className="th"><Ic n="pkg" /></span>
                    <div className="grow">
                      <div className="nm">{item.name}</div>
                      <div className="pr tnum">{fa(item.qty)} × {tomanT(item.unitPrice)}</div>
                    </div>
                    <b className="tnum" style={{ fontSize: 14 }}>{tomanT(item.unitPrice * item.qty)}</b>
                  </div>
                ))}
              </div>
              <div className="cart-sum">
                <div className="sum-row"><span>جمع اقلام</span><span className="tnum">{tomanT(order.totals.items)}</span></div>
                {order.totals.discount > 0 ? (
                  <div className="sum-row green">
                    <span>{order.totals.code ? `تخفیف (${order.totals.code})` : "تخفیف"}</span>
                    <span className="tnum">−{tomanT(order.totals.discount)}</span>
                  </div>
                ) : null}
                <div className="sum-row">
                  <span>{order.mode === "pickup" ? "تحویل حضوری" : "هزینه ارسال"}</span>
                  <span className="tnum">{order.totals.delivery ? tomanT(order.totals.delivery) : "رایگان"}</span>
                </div>
                <div className="sum-row total"><span>مبلغ سفارش</span><span className="tnum">{tomanT(order.totals.total)}</span></div>
              </div>
              <dl className="kv" style={{ marginTop: 12 }}>
                <dt>فروشگاه</dt>
                <dd>{order.businessHref ? <Link className="link" href={order.businessHref}>{order.businessName}</Link> : order.businessName}</dd>
                <dt>کد پیگیری</dt><dd className="tnum">{order.number}</dd>
                <dt>زمان ثبت</dt><dd className="tnum">{fmtTime(order.placedAt)} · {fmtDate(order.placedAt)}</dd>
                <dt>روش دریافت</dt><dd>{order.mode === "pickup" ? "تحویل حضوری" : "ارسال به محل"}</dd>
                <dt>پرداخت</dt><dd>{order.paymentLabel}</dd>
                {order.addressText ? <><dt>آدرس</dt><dd style={{ fontWeight: 500, lineHeight: 1.7 }}>{order.addressText}</dd></> : null}
                {order.note ? <><dt>توضیحات</dt><dd style={{ fontWeight: 500 }}>{order.note}</dd></> : null}
              </dl>
            </div>
          </details>

          {order.status === "done" ? <DeliveredRating orderNumber={order.number} /> : null}

          {active ? (
            <section className="card pad trk-help" aria-labelledby="trk-help-title">
              <h2 id="trk-help-title">کمک می‌خواهید؟</h2>
              <p className="hint" style={{ marginTop: 0 }}>
                دربارهٔ این سفارش با فروشگاه در تماس باشید؛ کد پیگیری را آماده داشته باشید.
              </p>
              <div className="row" style={{ gap: 10, flexWrap: "wrap" }}>
                {order.businessPhone ? (
                  <a href={`tel:${order.businessPhone}`} className="btn btn-ghost btn-sm">
                    <Ic n="phone" c="sm" />تماس با فروشگاه
                  </a>
                ) : (
                  <span className="hint">شمارهٔ تماس فروشگاه در دسترس نیست.</span>
                )}
                <Link href="/orders" className="btn btn-plain btn-sm">همهٔ سفارش‌ها</Link>
              </div>
            </section>
          ) : null}
        </div>

        <aside>
          <div className="card pad">
            <b>خلاصه</b>
            <dl className="kv" style={{ marginTop: 10 }}>
              <dt>وضعیت پرداخت</dt>
              <dd>{order.paymentLabel}</dd>
              <dt>مبلغ</dt>
              <dd className="tnum">{tomanT(order.totals.total)}</dd>
              <dt>روش دریافت</dt>
              <dd>{order.mode === "pickup" ? "تحویل حضوری" : "ارسال به محل"}</dd>
            </dl>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 14 }}>
              {actions?.onReorder ? (
                <button type="button" className="btn btn-soft btn-block" onClick={actions.onReorder}>
                  <Ic n="refresh" c="sm" />سفارش مجدد
                </button>
              ) : null}
              {canCancel ? (
                <button
                  type="button"
                  className="btn btn-danger btn-block"
                  disabled={actions?.cancelBusy}
                  onClick={() => {
                    if (window.confirm("این سفارش لغو شود؟ لغو سفارش قابل بازگشت نیست.")) actions?.onCancel?.();
                  }}
                >
                  {actions?.cancelBusy ? "در حال لغو…" : "لغو سفارش"}
                </button>
              ) : null}
            </div>
            {actions?.cancelError ? (
              <p className="err-msg" role="alert" style={{ marginTop: 10 }}>
                <Ic n="alert" c="sm" />{actions.cancelError}
              </p>
            ) : null}
            {active && !canCancel ? (
              <p className="hint" style={{ marginTop: 10 }}>{actions?.cancelNote || "لغو سفارش در این وضعیت از این صفحه ممکن نیست."}</p>
            ) : null}
            {actions?.onRefresh ? (
              <button type="button" className="btn btn-plain btn-block" style={{ marginTop: 8 }} onClick={actions.onRefresh}>
                <Ic n="refresh" c="sm" />به‌روزرسانی وضعیت
              </button>
            ) : null}
          </div>
        </aside>
      </div>
    </div>
  );
}
