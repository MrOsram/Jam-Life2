"use client";
/* امروز — نمای روز فروشنده: فروش، تعداد سفارش، میانگین آماده‌سازی و وضعیت باز/بسته.
   اعداد از سفارش‌های واقعی سرور محاسبه می‌شوند. */

import {businessDay} from "@/lib/journey";
import {useNowMs} from "@/lib/clock";
import Link from "next/link";
import PanelShell, { PTop, usePanelSid } from "@/components/features/panel-page";
import { STORES } from "@/lib/data";
import { useCommerce, useSellerOrders, type OrderRow } from "@/lib/commerce";
import { fa, tomanT } from "@/lib/format";
import Ic from "@/components/icons";

const FAILED = ["rejected", "canceled", "refunded"];

const minutesBetween = (from: string, to: string) =>
  Math.max(0, Math.round((new Date(to).getTime() - new Date(from).getTime()) / 60000));

/** Real preparation time: accepted → ready/sent/done when both events exist. */
export function averagePrepMinutes(orders: OrderRow[]): number | null {
  const samples: number[] = [];
  for (const order of orders) {
    const history = order.history || [];
    const accepted = history.find((entry) => entry.status === "accepted");
    const finished = history.find((entry) => ["ready", "sent", "done"].includes(entry.status));
    if (accepted && finished) samples.push(minutesBetween(accepted.at, finished.at));
  }
  if (!samples.length) return null;
  return Math.round(samples.reduce((sum, value) => sum + value, 0) / samples.length);
}

function PanelOverviewInner() {
  const { sid } = usePanelSid();
  const { storeOf, business } = useCommerce();
  const { orders, loading, error, refresh } = useSellerOrders(sid);
  const store = storeOf(sid) || STORES[0];

  const today = businessDay(new Date(useNowMs()));
  const todays = orders.filter(order => businessDay(new Date(order.created_at)) === today);
  const pending = orders.filter(order => order.status === "placed").length;
  const valid = todays.filter((order) => !FAILED.includes(order.status));
  const sales = valid.reduce((sum, order) => sum + order.total_toman, 0);
  const openOrders = orders.filter((order) => ["placed", "accepted", "preparing", "ready", "sent"].includes(order.status));
  const avgPrep = averagePrepMinutes(todays);
  const readiness = business(sid)?.readiness;
  const checks = readiness ? [
    { label: "نام فروشگاه", done: readiness.name, href: "/panel/settings" },
    { label: "معرفی فروشگاه", done: readiness.description, href: "/panel/settings" },
    { label: "تصویر فروشگاه", done: readiness.logo, href: "/panel/settings" },
    { label: "منوی فعال", done: readiness.active_menu, href: "/panel/menu" },
    { label: "محصول موجود", done: readiness.available_product, href: "/panel/products" },
    { label: "تصویر محصول", done: readiness.product_image, href: "/panel/products" },
  ] : [];

  return (
    <>
      <PTop
        title="امروز"
        sub={store.name}
        actions={
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => refresh()} disabled={loading}>
            <Ic n="refresh" c="sm" />به‌روزرسانی
          </button>
        }
      />

      {error ? <p className="c7-error" role="alert">{error}</p> : null}

      {!loading && !error && pending > 0 && <Link href="/panel/orders" className="pending-orders">
        <Ic n="clock"/><strong>{fa(pending)} سفارش منتظر بررسی</strong><span>بررسی سفارش‌ها</span><Ic n="chevL"/>
      </Link>}
      <div className="pnl-today" aria-busy={loading}>
        <section className="card pad pnl-sales" aria-labelledby="pnl-sales-title">
          <h2 id="pnl-sales-title">ارزش سفارش‌های امروز</h2>
          <strong className="tnum" aria-live="polite">
            {loading ? "…" : todays.length ? tomanT(sales) : "—"}
          </strong>
          {!loading && valid.length > 0 && <p>میانگین هر سفارش: {tomanT(Math.round(sales/valid.length))}</p>}
          <p className="hint">
            {!loading && !todays.length
              ? "امروز هنوز سفارشی ثبت نشده است."
              : "جمع سفارش‌های ثبت‌شدهٔ امروز، بدون سفارش‌های ردشده، لغوشده و مرجوع. پرداخت نقدی هنگام تحویل تأیید نهایی نشده است."}
          </p>
        </section>

        <section className="card pad" aria-labelledby="pnl-count-title">
          <h2 id="pnl-count-title">سفارش‌های امروز</h2>
          <strong className="tnum" aria-live="polite">{loading ? "…" : fa(todays.length)}</strong>
          <p className="hint">{fa(openOrders.length)} سفارش در جریان در همهٔ روزها</p>
          <Link className="btn btn-soft btn-sm" href="/panel/orders">دیدن سفارش‌ها</Link>
        </section>

        <section className="card pad" aria-labelledby="pnl-prep-title">
          <h2 id="pnl-prep-title">میانگین آماده‌سازی</h2>
          <strong className="tnum" aria-live="polite">{loading ? "…" : avgPrep === null ? "—" : `${fa(avgPrep)} دقیقه`}</strong>
          <p className="hint">
            {avgPrep === null
              ? "برای محاسبه، به سفارش‌های امروز با رویداد «تأیید» و «آماده» نیاز است."
              : "از زمان تأیید تا آماده شدن، بر پایهٔ زمان‌های ثبت‌شدهٔ سرور."}
          </p>
        </section>

        <section className="card pad pnl-open" aria-labelledby="pnl-open-title">
          <h2 id="pnl-open-title">وضعیت فروشگاه</h2>
          <label className="pnl-open-toggle">
            <input type="checkbox" disabled aria-describedby="pnl-open-note" />
            <span className="pnl-open-track" aria-hidden="true"><span /></span>
            <span className="pnl-open-text">باز برای سفارش</span>
          </label>
          <p className="hint" id="pnl-open-note">
            بک‌اند هنوز وضعیت باز/بستهٔ فروشگاه را ذخیره نمی‌کند؛ این کلید تا افزودن آن فیلد غیرفعال است.
          </p>
        </section>
      </div>

      {readiness ? (
        <section className="card pad" style={{ margin: "24px 0" }} aria-labelledby="seller-readiness">
          <h2 id="seller-readiness">آماده‌سازی فروشگاه</h2>
          <p>از اطلاعات ثبت‌شده در سرور: {fa(checks.filter((item) => item.done).length)} از {fa(checks.length)} مورد تکمیل شده است.</p>
          <ul style={{ lineHeight: 2.2, paddingInlineStart: 24 }}>
            {checks.map((item) => (
              <li key={item.label}>
                {item.done ? "✓" : "○"} {item.label} — {item.done ? "ثبت شده" : "ثبت نشده"}{" "}
                <Link className="link" href={item.href}>تکمیل</Link>
              </li>
            ))}
          </ul>
          <p className="hint">این فهرست تأیید انتشار نیست؛ ساعات کاری و روش تحویل هنوز در بک‌اند ذخیره نمی‌شوند.</p>
        </section>
      ) : null}

      <section className="pnl-quick" aria-labelledby="pnl-quick-title">
        <h2 id="pnl-quick-title">کارهای سریع</h2>
        <div>
          <Link href="/panel/orders"><Ic n="bell" /><b>سفارش جدید</b><span>تأیید، آماده‌سازی و تحویل</span></Link>
          <Link href="/panel/products"><Ic n="layers" /><b>محصول و قیمت</b><span>موجودی و ویرایش سریع قیمت</span></Link>
          <Link href="/panel/inperson"><Ic n="qr" /><b>خرید حضوری</b><span>اسکن یا ورود کد مشتری</span></Link>
          <Link href="/panel/growth"><Ic n="trend" /><b>رشد و مالی</b><span>کمپین، گزارش و تسویه</span></Link>
        </div>
      </section>
    </>
  );
}

export default function PanelPage() {
  return (
    <PanelShell>
      <PanelOverviewInner />
    </PanelShell>
  );
}
