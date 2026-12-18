"use client";

/* Demo checkout for the local catalog. It uses the same CheckoutForm as the
   server-backed checkout, but prices, coupons and order storage stay local and
   are labelled as demo. No simulated online gateway is offered. */

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Ic } from "@/components/icons";
import { cartSummary, useJam } from "@/lib/state";
import { deliveryFee, openState } from "@/lib/data";
import { fmtTime } from "@/lib/format";
import { useStoreClock } from "@/lib/use-store-open";
import { checkoutTotals, clearDraft, couponDiscountFor, type CheckoutTotals } from "@/lib/checkout";
import { CheckoutForm, type CheckoutSubmitPayload } from "@/components/features/checkout-form";
import { ApiCheckoutPage } from "@/components/features/api-checkout-page";

const CODES: Record<string, { pct: number; max: number; pickupOnly?: boolean; label: string }> = {
  JAM10: { pct: 10, max: 60000, label: "۱۰٪ تخفیف تا سقف ۶۰ هزار تومان" },
  PICKUP5: { pct: 5, max: 40000, pickupOnly: true, label: "۵٪ تخفیف ویژه تحویل حضوری" },
};

/** 30-minute demo slots inside the store's opening hours. */
function timeSlots(isOpen: (date: Date) => boolean): string[] {
  const out: string[] = [];
  const nowDay = new Date().getDate();
  const cursor = new Date();
  cursor.setSeconds(0, 0);
  cursor.setMinutes(Math.ceil((cursor.getMinutes() + 45) / 30) * 30);
  for (let i = 0; out.length < 8 && i < 96; i++) {
    if (isOpen(cursor)) {
      const day = cursor.getDate() === nowDay ? "امروز" : "فردا";
      out.push(`${day}، ساعت ${fmtTime(cursor)} تا ${fmtTime(cursor.getTime() + 30 * 60000)}`);
    }
    cursor.setTime(cursor.getTime() + 30 * 60000);
  }
  return out.length ? out : ["اولین زمان بازگشایی"];
}

function DemoCheckoutPage() {
  const router = useRouter();
  const { cart, ready, addrs, selectedAddr, addAddress, placeOrder, setProfile, toast } = useJam();
  const cs = cartSummary(cart);
  const store = cs.store;

  const [method, setMethod] = useState<"delivery" | "pickup">("delivery");
  const [coupon, setCoupon] = useState<string | null>(null);
  const [couponError, setCouponError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const redirected = useRef(false);

  const now = useStoreClock();
  const state = useMemo(() => (store ? openState(store, now) : undefined), [store, now]);
  const isOpen = (date: Date) => (store ? openState(store, date).open : true);
  const slots = useMemo(() => timeSlots(isOpen), [store?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  /* A store that does not deliver always checks out as pickup. */
  useEffect(() => {
    if (store && !store.delivery && store.pickup) setMethod("pickup");
    if (store && !store.pickup && store.delivery) setMethod("delivery");
  }, [store?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (ready && !cs.lines.length && !redirected.current) {
      redirected.current = true;
      toast("سبد خرید خالی است", "err");
      router.replace("/search");
    }
  }, [ready, cs.lines.length, router, toast]);

  if (!store || !cs.lines.length) {
    return (
      <div className="container">
        <div className="page-title"><h1>تکمیل سفارش</h1></div>
        <div className="card">
          <div className="empty">
            <div className="e-ic"><Ic n="bag" /></div>
            <b>سبد خرید شما خالی است</b>
            <div style={{ fontSize: 14 }}>برای ثبت سفارش، ابتدا محصولی به سبد اضافه کنید.</div>
            <div style={{ marginTop: 16 }}>
              <Link href="/" className="btn btn-primary">بازگشت به خانه</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const rule = coupon ? CODES[coupon] : undefined;
  const couponIneligible = !!rule?.pickupOnly && method !== "pickup";
  const couponDiscount = couponIneligible ? 0 : couponDiscountFor(cs.items, rule);
  const fee = method === "delivery" && store.delivery ? cs.delivery : 0;
  const totals: CheckoutTotals = checkoutTotals(cs.items, cs.discount, fee, couponDiscount);

  const submit = async (payload: CheckoutSubmitPayload) => {
    setSubmitting(true);
    const order = placeOrder({
      sid: store.id,
      mode: payload.mode,
      addrText: payload.mode === "delivery" ? payload.addressText : store.address,
      name: payload.name,
      phone: payload.phone,
      when: payload.preferredTime ? payload.preferredTime : "در اسرع وقت",
      note: payload.note,
      pay: "offline",
      code: coupon ?? undefined,
      codeDisc: couponDiscount,
      items: cs.lines,
      totals: {
        items: cs.items,
        discount: cs.discount + couponDiscount,
        delivery: totals.delivery,
        total: totals.total,
      },
    });
    setProfile({ name: payload.name, phone: payload.phone });
    clearDraft();
    redirected.current = true;
    router.push(`/order/${order.id}?new=1`);
  };

  return (
    <div className="container">
      <div className="crumbs">
        <Link href="/" className="ui-tap-link">خانه</Link>
        <Ic n="chevL" c="sm" />
        <Link href={`/store/${store.id}`} className="ui-tap-link">{store.name}</Link>
        <Ic n="chevL" c="sm" />
        <span>تکمیل سفارش</span>
      </div>

      <div className="page-title">
        <h1>تکمیل سفارش</h1>
        <p className="ux-page-sub">این نسخهٔ نمایشی است؛ سفارش فقط در همین مرورگر ثبت می‌شود و پرداخت بانکی انجام نمی‌شود.</p>
      </div>

      <CheckoutForm
        storeName={store.name}
        storeHref={`/store/${store.id}`}
        storeAddress={store.address}
        supports={{ delivery: store.delivery, pickup: store.pickup }}
        minOrder={store.minOrder}
        lines={cs.lines.map((line) => ({ key: line.pid, name: line.name, qty: line.qty, unitPrice: line.price }))}
        count={cs.count}
        totals={totals}
        addrs={addrs}
        initialAddressId={selectedAddr ?? ""}
        onAddAddress={(address) => addAddress(address)}
        slots={slots}
        scheduling={{ available: true, nowAvailable: !!state?.open }}
        payment={{
          offlineLabel: method === "pickup" ? "پرداخت در فروشگاه" : "پرداخت هنگام تحویل",
          online: {
            enabled: false,
            reason: "درگاه واقعی در این نسخهٔ نمایشی وجود ندارد.",
          },
        }}
        coupon={{
          supported: true,
          applied: coupon,
          discount: couponDiscount,
          error: coupon ? (couponIneligible ? "این کد فقط برای تحویل حضوری است." : "") : couponError,
          label: rule?.label,
          hint: "کدهای نمونه: JAM10 · PICKUP5",
          apply: (raw) => {
            const code = raw.trim().toUpperCase();
            if (!code) {
              setCoupon(null);
              setCouponError("");
              return;
            }
            const found = CODES[code];
            if (!found) {
              setCouponError("کد تخفیف معتبر نیست.");
              return;
            }
            if (found.pickupOnly && method !== "pickup") {
              setCouponError("این کد فقط برای تحویل حضوری است.");
              return;
            }
            setCoupon(code);
            setCouponError("");
          },
          clear: () => {
            setCoupon(null);
            setCouponError("");
          },
        }}
        submitting={submitting}
        submitLabel="ثبت سفارش"
        onSubmit={submit}
        onModeChange={setMethod}
        footerNote={
          <p className="hint" style={{ margin: "10px 0 0", textAlign: "center" }}>
            سفارش نمایشی است و به فروشگاه واقعی ارسال نمی‌شود؛ هزینهٔ ارسال {deliveryFee(store) ? "تخمینی" : "محاسبه‌شده"} است.
          </p>
        }
      />
    </div>
  );
}

/* Real backend stores use a server-authoritative checkout; the demo checkout
   remains available only for demo stores. */
export function CheckoutPage() {
  const { cart } = useJam();
  const cs = cartSummary(cart);
  if (cs.store?.api) return <ApiCheckoutPage store={cs.store} />;
  return <DemoCheckoutPage />;
}
