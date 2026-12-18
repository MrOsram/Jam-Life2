"use client";

/* Checkout for backend public-store carts. The server validates every item and
   returns the authoritative totals; the client never submits prices. The order
   form itself is shared with the demo store (CheckoutForm). */

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Ic } from "@/components/icons";
import { useAuth } from "@/lib/auth";
import { ApiError, apiFetch } from "@/lib/api";
import { useJam, cartSummary } from "@/lib/state";
import { storeHref, type Store } from "@/lib/data";
import { fa } from "@/lib/format";
import { checkoutTotals, clearDraft } from "@/lib/checkout";
import { CheckoutForm, SERVER_COUPON_UNAVAILABLE, type CheckoutSubmitPayload } from "@/components/features/checkout-form";

type Quote = {
  mode: "delivery" | "pickup";
  subtotal_toman: number;
  discount_toman: number;
  delivery_fee_toman: number;
  total_toman: number;
  items: { product_id: number; name: string; unit_price_toman: number; quantity: number; line_total_toman: number }[];
};

export function ApiCheckoutPage({ store }: { store: Store }) {
  const router = useRouter();
  const { ready: authReady, isAuthenticated, user } = useAuth();
  const { cart, ready, addrs, addAddress, clearCart, setProfile, toast } = useJam();
  const cs = cartSummary(cart);

  const [mode, setMode] = useState<"delivery" | "pickup">("delivery");
  const [quote, setQuote] = useState<Quote | null>(null);
  const [quoteError, setQuoteError] = useState("");
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const idem = useRef("");

  const items = useMemo(
    () =>
      (cart?.sid === store.id ? cart.items : [])
        .map((item) => {
          const match = /^api-p(\d+)$/.exec(item.pid);
          return match ? { product_id: Number(match[1]), quantity: item.qty } : null;
        })
        .filter((x): x is { product_id: number; quantity: number } => !!x),
    [cart, store.id],
  );
  const itemsKey = JSON.stringify(items);

  /* The key is reused for retries of the same basket; the server enforces
     uniqueness per (business, customer, key) and returns the existing order. */
  useEffect(() => {
    idem.current = "";
  }, [itemsKey, mode]);

  useEffect(() => {
    if (!authReady || !isAuthenticated || !items.length) {
      setQuote(null);
      return;
    }
    let active = true;
    setQuoteLoading(true);
    setQuoteError("");
    apiFetch<Quote>("/commerce/orders/quote/", {
      method: "POST",
      body: { business_id: store.apiBusinessId, items, mode },
    })
      .then((res) => {
        if (active) setQuote(res);
      })
      .catch((err) => {
        if (active) {
          setQuote(null);
          setQuoteError(err instanceof Error ? err.message : "محاسبهٔ مبلغ ناموفق بود.");
        }
      })
      .finally(() => {
        if (active) setQuoteLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authReady, isAuthenticated, itemsKey, mode, store.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const lines = useMemo(
    () =>
      quote
        ? quote.items.map((item) => ({
            key: String(item.product_id),
            name: item.name,
            qty: item.quantity,
            unitPrice: item.unit_price_toman,
          }))
        : cs.lines.map((line) => ({ key: line.pid, name: line.name, qty: line.qty, unitPrice: line.price })),
    [quote, cs.lines],
  );

  const totals = quote
    ? checkoutTotals(quote.subtotal_toman, quote.discount_toman, quote.delivery_fee_toman, 0, false)
    : checkoutTotals(cs.items, cs.discount, cs.delivery, 0);

  const submit = async (payload: CheckoutSubmitPayload) => {
    setSubmitError("");
    if (!isAuthenticated) {
      router.push("/login?next=/checkout");
      return;
    }
    if (!items.length) {
      setSubmitError("سبد خرید خالی است.");
      return;
    }
    if (!quote) {
      setSubmitError("مبلغ سفارش هنوز از سرور تأیید نشده است.");
      return;
    }
    if (!idem.current) {
      idem.current =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    }
    setSubmitting(true);
    try {
      const res = await apiFetch<{ created: boolean; order: { number: string } }>("/commerce/orders/", {
        method: "POST",
        body: {
          business_id: store.apiBusinessId,
          items,
          mode: payload.mode,
          payment_method: "offline",
          customer_name: payload.name,
          customer_phone: payload.phone,
          address_text: payload.addressText,
          note: payload.note,
          preferred_time: payload.preferredTime,
          idempotency_key: idem.current,
        },
      });
      setProfile({ name: payload.name, phone: payload.phone });
      clearCart();
      clearDraft();
      router.push(`/order/${res.order.number}?new=1`);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        router.push("/login?next=/checkout");
        return;
      }
      setSubmitError(err instanceof Error ? err.message : "ثبت سفارش ناموفق بود.");
      setSubmitting(false);
    }
  };

  if (!ready) return <div className="container" style={{ minHeight: "40vh" }} />;
  if (!items.length) {
    return (
      <div className="container">
        <div className="page-title"><h1>تکمیل سفارش</h1></div>
        <div className="card">
          <div className="empty">
            <div className="e-ic"><Ic n="bag" /></div>
            <b>سبد خرید شما خالی است</b>
            <div style={{ marginTop: 16 }}>
              <Link href={storeHref(store)} className="btn btn-primary">بازگشت به منو</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="crumbs">
        <Link href="/" className="ui-tap-link">خانه</Link>
        <Ic n="chevL" c="sm" />
        <Link href={storeHref(store)} className="ui-tap-link">{store.name}</Link>
        <Ic n="chevL" c="sm" />
        <span>تکمیل سفارش</span>
      </div>
      <div className="page-title">
        <h1>تکمیل سفارش</h1>
        <p className="ux-page-sub">
          {quoteLoading
            ? "در حال دریافت مبلغ نهایی از فروشگاه…"
            : quote
              ? "مبلغ نهایی از سرور خوانده شده است؛ مبلغ دیگری اضافه نمی‌شود."
              : "قیمت‌ها و جمع نهایی توسط سرور محاسبه می‌شود."}
        </p>
      </div>

      <CheckoutForm
        storeName={store.name}
        storeHref={storeHref(store)}
        storeAddress={store.address}
        supports={{ delivery: true, pickup: true }}
        minOrder={0}
        lines={lines}
        count={quote ? quote.items.reduce((sum, item) => sum + item.quantity, 0) : cs.count}
        totals={totals}
        totalsPending={quoteLoading}
        totalsError={quoteError}
        addrs={addrs}
        onAddAddress={(address) => {
          const created = addAddress(address);
          toast("آدرس جدید ذخیره شد");
          return created;
        }}
        slots={[]}
        scheduling={{
          available: false,
          reason: "زمان‌های آزاد فروشگاه از سرور خوانده نمی‌شود؛ سفارش در اسرع وقت ثبت می‌شود.",
        }}
        payment={{
          offlineLabel: "پرداخت هنگام تحویل",
          online: {
            enabled: false,
            reason: "درگاه پرداخت آنلاین برای سفارش‌ها متصل نیست.",
          },
        }}
        coupon={{ supported: false, reason: SERVER_COUPON_UNAVAILABLE }}
        submitting={submitting}
        submitError={submitError}
        blockedReason={
          !authReady
            ? "در حال بررسی حساب کاربری…"
            : !isAuthenticated
              ? "برای ثبت سفارش وارد حساب شوید."
              : ""
        }
        submitLabel="ثبت سفارش"
        onSubmit={submit}
        onModeChange={setMode}
        guestNotice={
          !authReady ? null : !isAuthenticated ? (
            <div className="notice blue" style={{ marginBottom: 16 }}>
              <Ic n="info" />
              <span>
                ثبت سفارش به حساب کاربری نیاز دارد.{" "}
                <Link className="link" href="/login?next=/checkout">ورود با کد یک‌بارمصرف</Link>
              </span>
            </div>
          ) : null
        }
        footerNote={
          <p className="hint" style={{ margin: "10px 0 0", textAlign: "center" }}>
            پرداخت نقدی/کارت‌خوان هنگام تحویل ثبت می‌شود؛ پرداخت آنلاین این سفارش به درگاه بانکی متصل نیست.
            {user?.phone ? <span className="tnum"> · {fa(items.length)} قلم برای {store.name}</span> : null}
          </p>
        }
      />
    </div>
  );
}
