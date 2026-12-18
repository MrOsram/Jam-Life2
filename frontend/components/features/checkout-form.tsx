"use client";

/* Shared checkout screen. The demo store and the server-backed store render the
   same form; only the totals source and submit action differ. */

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Ic } from "@/components/icons";
import type { Address } from "@/lib/state";
import {
  FIELD_IDS,
  FIELD_LABELS,
  FIELD_ORDER,
  type CheckoutErrors,
  type CheckoutField,
  type CheckoutMode,
  type CheckoutTotals,
  type CheckoutValues,
  emptyCheckoutValues,
  firstInvalidField,
  loadDraft,
  normalizePhone,
  saveDraft,
  validateCheckout,
} from "@/lib/checkout";
import { fa, tomanT } from "@/lib/format";

export type CheckoutLine = { key: string; name: string; qty: number; unitPrice: number };

export type CheckoutCoupon =
  | {
      supported: true;
      applied: string | null;
      discount: number;
      error: string;
      hint?: string;
      label?: string;
      apply: (code: string) => void;
      clear: () => void;
    }
  | { supported: false; reason: string };

export type CheckoutSubmitPayload = {
  mode: CheckoutMode;
  addressTitle: string;
  addressText: string;
  name: string;
  phone: string;
  when: "now" | "later";
  preferredTime: string;
  note: string;
  payment: "online" | "offline";
};

type Props = {
  storeName: string;
  storeHref: string;
  storeAddress?: string;
  supports: { delivery: boolean; pickup: boolean };
  minOrder?: number;
  lines: CheckoutLine[];
  count: number;
  totals: CheckoutTotals;
  totalsPending?: boolean;
  totalsError?: string;
  addrs: Address[];
  initialAddressId?: string;
  onAddAddress: (address: { title: string; text: string }) => Address | void;
  slots: string[];
  scheduling: { available: boolean; nowAvailable?: boolean; reason?: string };
  payment: { offlineLabel: string; online: { enabled: boolean; reason?: string } };
  coupon: CheckoutCoupon;
  submitting: boolean;
  submitError?: string;
  blockedReason?: string;
  submitLabel: string;
  onSubmit: (payload: CheckoutSubmitPayload) => void | Promise<void>;
  onModeChange?: (mode: CheckoutMode) => void;
  guestNotice?: React.ReactNode;
  footerNote?: React.ReactNode;
};

export function CheckoutForm(props: Props) {
  const { lines, count, totals, addrs, slots, scheduling, payment, coupon } = props;

  const [values, setValues] = useState<CheckoutValues>(() => ({
    ...emptyCheckoutValues(),
    name: "",
    phone: "",
  }));
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [showSummary, setShowSummary] = useState(false);
  const [addrForm, setAddrForm] = useState(false);
  const [addrTitle, setAddrTitle] = useState("");
  const [addrText, setAddrText] = useState("");
  const [addrErr, setAddrErr] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const set = <K extends keyof CheckoutValues>(key: K, value: CheckoutValues[K]) =>
    setValues((previous) => ({ ...previous, [key]: value }));

  /* Restore a draft for this tab, then keep it current. */
  useEffect(() => {
    const draft = loadDraft();
    if (draft) {
      setValues((previous) => ({ ...previous, ...draft, name: draft.name || previous.name }));
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveDraft(values);
  }, [values, hydrated]);

  /* Supported fulfillment methods only. */
  const mode: CheckoutMode =
    values.mode === "delivery" && !props.supports.delivery
      ? "pickup"
      : values.mode === "pickup" && !props.supports.pickup
        ? "delivery"
        : values.mode;

  const nowAvailable = scheduling.nowAvailable !== false;
  const effectiveWhen = scheduling.available && nowAvailable ? values.when : "later";

  /* Let a caller price the resolved mode (for example a pickup-only store). */
  useEffect(() => {
    props.onModeChange?.(mode);
  }, [mode]); // eslint-disable-line react-hooks/exhaustive-deps

  /* Keep a valid address selected. */
  const address = useMemo(
    () => addrs.find((item) => item.id === values.addressId) || addrs.find((item) => item.id === props.initialAddressId) || addrs[0],
    [addrs, values.addressId, props.initialAddressId],
  );

  useEffect(() => {
    if (address && address.id !== values.addressId) {
      setValues((previous) => ({ ...previous, addressId: address.id }));
    }
  }, [address, values.addressId]);

  /* The parent recomputes totals for the current coupon, so the form only
     displays them and never invents a second discount. */
  const couponDiscount = totals.couponDiscount;
  const payable = totals.total;

  const minOrder = props.minOrder ?? 0;
  const belowMinimum = minOrder > 0 && totals.items < minOrder;

  const disabledReason = props.submitting
    ? "در حال ثبت سفارش؛ دوباره ارسال نکنید."
    : props.blockedReason
      ? props.blockedReason
      : props.totalsPending
        ? "در حال تأیید مبلغ از سرور…"
        : props.totalsError
          ? props.totalsError
          : !lines.length
            ? "سبد خرید خالی است."
            : belowMinimum
              ? `حداقل خرید این فروشگاه ${tomanT(minOrder)} است.`
              : "";

  const focusField = (field: CheckoutField) => {
    const element = document.getElementById(FIELD_IDS[field]);
    if (element) {
      element.scrollIntoView({ block: "center", behavior: "smooth" });
      element.focus({ preventScroll: true });
      return;
    }
    formRef.current?.querySelector<HTMLElement>(`[data-field="${field}"]`)?.focus();
  };

  const submit = async () => {
    const nextErrors = validateCheckout(
      { ...values, mode },
      { requiresAddress: mode === "delivery", scheduledAvailable: scheduling.available },
    );
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      setShowSummary(true);
      setShowCoupon(false);
      const first = firstInvalidField(nextErrors);
      if (first) requestAnimationFrame(() => focusField(first));
      return;
    }
    setShowSummary(false);
    if (disabledReason) return;
    const chosen = address;
    await props.onSubmit({
      mode,
      addressTitle: chosen?.title ?? "",
      addressText: mode === "delivery" && chosen ? `${chosen.title} — ${chosen.text}` : "",
      name: values.name.trim(),
      phone: normalizePhone(values.phone),
      when: effectiveWhen,
      preferredTime: effectiveWhen === "now" ? "" : values.slot || slots[0] || "",
      note: values.note.trim(),
      payment: values.payment === "online" && payment.online.enabled ? "online" : "offline",
    });
  };

  const [showCoupon, setShowCoupon] = useState(false);

  const saveAddress = () => {
    const text = addrText.trim();
    if (text.length < 6) {
      setAddrErr("آدرس را کامل‌تر وارد کنید (دست‌کم ۶ نویسه).");
      return;
    }
    const created = props.onAddAddress({ title: addrTitle.trim() || "آدرس جدید", text });
    if (created) {
      set("addressId", created.id);
      setErrors((previous) => ({ ...previous, address: undefined }));
    }
    setAddrForm(false);
    setAddrTitle("");
    setAddrText("");
    setAddrErr("");
  };

  const errorCount = FIELD_ORDER.filter((field) => !!errors[field]).length;

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
      ref={formRef}
      className="co2-page"
    >
      {showSummary && errorCount > 0 ? (
        <div className="co2-error-summary" role="alert" aria-live="assertive">
          <b>
            <Ic n="alert" c="sm" /> {fa(errorCount)} مورد نیاز به اصلاح دارد
          </b>
          <ul>
            {FIELD_ORDER.filter((field) => errors[field]).map((field) => (
              <li key={field}>
                <button type="button" className="link" onClick={() => focusField(field)}>
                  {FIELD_LABELS[field]}: {errors[field]}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {props.guestNotice}

      <div className="co2-layout">
        <div className="co2-steps">
          {/* 1 — Fulfillment */}
          <section className="card co-step" aria-labelledby="co2-fulfillment">
            <h2 id="co2-fulfillment">
              <span className="n">۱</span>روش دریافت
            </h2>
            <div className="opt-grid" role="radiogroup" aria-label="روش دریافت سفارش">
              <button
                type="button"
                className={`opt ${mode === "delivery" ? "on" : ""}`}
                role="radio"
                aria-checked={mode === "delivery"}
                disabled={!props.supports.delivery}
                onClick={() => {
                  set("mode", "delivery");
                  props.onModeChange?.("delivery");
                }}
              >
                <span className="radio" />
                <span className="oi"><Ic n="truck" /></span>
                <span>
                  <b>ارسال به محل</b>
                  <small>
                    {props.supports.delivery
                      ? totals.delivery
                        ? <span className="tnum">هزینه ارسال: {tomanT(totals.delivery)}</span>
                        : "هزینه ارسال هنگام تأیید مبلغ مشخص می‌شود"
                      : "این فروشگاه ارسال ندارد"}
                  </small>
                </span>
              </button>
              <button
                type="button"
                className={`opt ${mode === "pickup" ? "on" : ""}`}
                role="radio"
                aria-checked={mode === "pickup"}
                disabled={!props.supports.pickup}
                onClick={() => {
                  set("mode", "pickup");
                  props.onModeChange?.("pickup");
                }}
              >
                <span className="radio" />
                <span className="oi"><Ic n="walk" /></span>
                <span>
                  <b>تحویل حضوری</b>
                  <small>
                    {props.supports.pickup ? "بدون هزینه ارسال" : "این فروشگاه تحویل حضوری ندارد"}
                  </small>
                </span>
              </button>
            </div>
            {mode === "pickup" && props.storeAddress ? (
              <div className="notice blue" style={{ marginTop: 12 }}>
                <Ic n="pin" />
                <span><b>آدرس فروشگاه:</b> {props.storeAddress}</span>
              </div>
            ) : null}
          </section>

          {/* 2 — Address (delivery only) */}
          {mode === "delivery" ? (
            <section className="card co-step" aria-labelledby="co2-address">
              <h2 id="co2-address">
                <span className="n">۲</span>آدرس تحویل
              </h2>
              <div
                id={FIELD_IDS.address}
                data-field="address"
                tabIndex={-1}
                aria-invalid={!!errors.address}
                aria-describedby={errors.address ? "co2-address-error" : undefined}
                className="co2-focus-target"
              >
                <div className="addr-list">
                  {addrs.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`addr-opt ${item.id === address?.id ? "on" : ""}`}
                      onClick={() => {
                        set("addressId", item.id);
                        setErrors((previous) => ({ ...previous, address: undefined }));
                      }}
                      role="radio"
                      aria-checked={item.id === address?.id}
                    >
                      <span className="oi"><Ic n="home" /></span>
                      <span className="grow">
                        <b style={{ display: "block", fontSize: 14 }}>{item.title}</b>
                        <span className="muted" style={{ fontSize: 14 }}>{item.text}</span>
                      </span>
                      {item.id === address?.id ? <Ic n="check" /> : null}
                    </button>
                  ))}
                  {!addrForm ? (
                    <button type="button" className="btn btn-ghost" onClick={() => setAddrForm(true)} style={{ alignSelf: "flex-start" }}>
                      <Ic n="plus" c="sm" /> افزودن آدرس جدید
                    </button>
                  ) : (
                    <div className="form-grid" style={{ width: "100%" }}>
                      <div className="field">
                        <label htmlFor="co2-addr-title">عنوان</label>
                        <input
                          className="input"
                          id="co2-addr-title"
                          value={addrTitle}
                          onChange={(event) => setAddrTitle(event.target.value)}
                          placeholder="مثلاً خانه مادر"
                          maxLength={60}
                        />
                      </div>
                      <div className="field full">
                        <label htmlFor="co2-addr-text">آدرس</label>
                        <textarea
                          className={`textarea${addrErr ? " err" : ""}`}
                          id="co2-addr-text"
                          value={addrText}
                          onChange={(event) => {
                            setAddrText(event.target.value);
                            setAddrErr("");
                          }}
                          placeholder="محله، خیابان، کوچه و پلاک"
                          maxLength={300}
                          aria-invalid={!!addrErr}
                        />
                        {addrErr ? (
                          <span className="err-msg" role="alert"><Ic n="alert" c="sm" />{addrErr}</span>
                        ) : null}
                      </div>
                      <div className="full row" style={{ gap: 10 }}>
                        <button type="button" className="btn btn-primary" onClick={saveAddress}>ذخیره آدرس</button>
                        <button type="button" className="btn btn-ghost" onClick={() => { setAddrForm(false); setAddrErr(""); }}>انصراف</button>
                      </div>
                    </div>
                  )}
                </div>
                {errors.address ? (
                  <span className="err-msg" id="co2-address-error" role="alert"><Ic n="alert" c="sm" />{errors.address}</span>
                ) : null}
              </div>
            </section>
          ) : null}

          {/* 3 — Time */}
          <section className="card co-step" aria-labelledby="co2-time">
            <h2 id="co2-time">
              <span className="n">{mode === "delivery" ? "۳" : "۲"}</span>زمان {mode === "pickup" ? "تحویل" : "ارسال"}
            </h2>
            {scheduling.available ? (
              <>
                <div className="seg" style={{ alignSelf: "flex-start" }} role="radiogroup" aria-label="زمان سفارش">
                  <button
                    type="button"
                    className={effectiveWhen === "now" ? "on" : ""}
                    role="radio"
                    aria-checked={effectiveWhen === "now"}
                    disabled={!nowAvailable}
                    onClick={() => set("when", "now")}
                  >
                    <Ic n="zap" />در اسرع وقت
                  </button>
                  <button
                    type="button"
                    className={effectiveWhen === "later" ? "on" : ""}
                    role="radio"
                    aria-checked={effectiveWhen === "later"}
                    onClick={() => set("when", "later")}
                  >
                    <Ic n="calendar" />زمان‌بندی
                  </button>
                </div>
                {!nowAvailable ? <p className="hint" style={{ margin: "8px 0 0" }}>فروشگاه اکنون بسته است؛ فقط زمان‌بندی در دسترس است.</p> : null}
                {effectiveWhen === "later" ? (
                  <div className="field" style={{ marginTop: 10, maxWidth: 340 }}>
                    <label htmlFor={FIELD_IDS.slot}>بازهٔ زمانی</label>
                    <select
                      className={`select${errors.slot ? " err" : ""}`}
                      id={FIELD_IDS.slot}
                      data-field="slot"
                      value={values.slot || slots[0] || ""}
                      onChange={(event) => {
                        set("slot", event.target.value);
                        setErrors((previous) => ({ ...previous, slot: undefined }));
                      }}
                      aria-invalid={!!errors.slot}
                    >
                      {slots.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
                    </select>
                    {errors.slot ? <span className="err-msg" role="alert"><Ic n="alert" c="sm" />{errors.slot}</span> : null}
                  </div>
                ) : null}
              </>
            ) : (
              <p className="hint" style={{ margin: 0 }}>
                {scheduling.reason || "زمان‌بندی برای این فروشگاه در دسترس نیست؛ سفارش در اسرع وقت ثبت می‌شود."}
              </p>
            )}
          </section>

          {/* 4 — Payment */}
          <section className="card co-step" aria-labelledby="co2-payment">
            <h2 id="co2-payment">
              <span className="n">{mode === "delivery" ? "۴" : "۳"}</span>روش پرداخت
            </h2>
            <div className="opt-grid" role="radiogroup" aria-label="روش پرداخت">
              <button
                type="button"
                className={`opt ${values.payment === "offline" ? "on" : ""}`}
                role="radio"
                aria-checked={values.payment === "offline"}
                onClick={() => set("payment", "offline")}
              >
                <span className="radio" />
                <span className="oi"><Ic n="cash" /></span>
                <span>
                  <b>{payment.offlineLabel}</b>
                  <small>پرداخت هنگام تحویل؛ تراکنش آنلاین انجام نمی‌شود.</small>
                </span>
              </button>
              <button
                type="button"
                className={`opt ${values.payment === "online" ? "on" : ""}`}
                role="radio"
                aria-checked={values.payment === "online"}
                disabled={!payment.online.enabled}
                onClick={() => set("payment", "online")}
              >
                <span className="radio" />
                <span className="oi"><Ic n="card" /></span>
                <span>
                  <b>پرداخت آنلاین</b>
                  <small>{payment.online.enabled ? "درگاه بانکی" : payment.online.reason || "درگاه پرداخت متصل نیست."}</small>
                </span>
              </button>
            </div>
          </section>

          {/* 5 — Note */}
          <section className="card co-step" aria-labelledby="co2-note">
            <h2 id="co2-note">
              <span className="n">{mode === "delivery" ? "۵" : "۴"}</span>توضیحات
            </h2>
            <div className="field">
              <label htmlFor="co2-note">
                یادداشت برای فروشگاه <span className="faint">(اختیاری)</span>
              </label>
              <textarea
                className="textarea"
                id="co2-note"
                value={values.note}
                onChange={(event) => set("note", event.target.value)}
                placeholder="مثلاً بدون پیاز، زنگ واحد ۲"
                maxLength={1000}
              />
            </div>
          </section>

          {/* Contact — part of the note step, still validated */}
          <section className="card co-step" aria-labelledby="co2-contact">
            <h2 id="co2-contact">
              <span className="n">{mode === "delivery" ? "۶" : "۵"}</span>اطلاعات تماس
            </h2>
            <div className="form-grid">
              <div className="field">
                <label htmlFor={FIELD_IDS.name}>نام و نام خانوادگی</label>
                <input
                  className={`input${errors.name ? " err" : ""}`}
                  id={FIELD_IDS.name}
                  data-field="name"
                  value={values.name}
                  onChange={(event) => {
                    set("name", event.target.value);
                    setErrors((previous) => ({ ...previous, name: undefined }));
                  }}
                  autoComplete="name"
                  maxLength={120}
                  aria-invalid={!!errors.name}
                />
                {errors.name ? <span className="err-msg" role="alert"><Ic n="alert" c="sm" />{errors.name}</span> : null}
              </div>
              <div className="field">
                <label htmlFor={FIELD_IDS.phone}>شماره موبایل</label>
                <input
                  className={`input input-ltr tnum${errors.phone ? " err" : ""}`}
                  id={FIELD_IDS.phone}
                  data-field="phone"
                  dir="ltr"
                  inputMode="numeric"
                  type="tel"
                  value={values.phone}
                  onChange={(event) => {
                    set("phone", event.target.value);
                    setErrors((previous) => ({ ...previous, phone: undefined }));
                  }}
                  placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                  autoComplete="tel"
                  maxLength={11}
                  aria-invalid={!!errors.phone}
                />
                {errors.phone ? (
                  <span className="err-msg" role="alert"><Ic n="alert" c="sm" />{errors.phone}</span>
                ) : (
                  <span className="hint">وضعیت سفارش در همین سایت پیگیری می‌شود؛ پیامک ارسال نمی‌شود.</span>
                )}
              </div>
            </div>
          </section>

          {/* 6 — Discount */}
          <section className="card co-step" aria-labelledby="co2-discount">
            <button
              type="button"
              className="co2-disclosure"
              aria-expanded={showCoupon}
              aria-controls="co2-discount-body"
              onClick={() => setShowCoupon((value) => !value)}
            >
              <span>
                <span className="n">{mode === "delivery" ? "۷" : "۶"}</span>
                کد تخفیف
              </span>
              <span className="row" style={{ gap: 8 }}>
                {coupon.supported && coupon.applied ? (
                  <span className="pill green"><span className="dot" />{coupon.applied}</span>
                ) : null}
                <Ic n="chevL" c="sm" />
              </span>
            </button>
            {showCoupon ? (
              <div id="co2-discount-body" style={{ marginTop: 12 }}>
                {coupon.supported ? (
                  <>
                    <div className="code-row">
                      <label className="sr" htmlFor="co2-code">کد تخفیف</label>
                      <input
                        className="input"
                        id="co2-code"
                        dir="ltr"
                        placeholder="کد تخفیف"
                        value={values.couponInput}
                        onChange={(event) => set("couponInput", event.target.value)}
                        maxLength={40}
                      />
                      <button
                        type="button"
                        className="btn btn-soft"
                        onClick={() => (coupon.applied ? coupon.clear() : coupon.apply(values.couponInput))}
                      >
                        {coupon.applied ? "حذف" : "اعمال"}
                      </button>
                    </div>
                    {coupon.error ? <p className="err-msg" role="alert"><Ic n="alert" c="sm" />{coupon.error}</p> : null}
                    {coupon.applied ? (
                      <p className="hint" style={{ color: "var(--brand)" }}>
                        <Ic n="check" c="sm" /> {coupon.label || "کد تخفیف اعمال شد."}
                      </p>
                    ) : coupon.hint ? (
                      <p className="hint">{coupon.hint}</p>
                    ) : null}
                  </>
                ) : (
                  <p className="hint" style={{ margin: 0 }}>{coupon.reason}</p>
                )}
              </div>
            ) : null}
          </section>
        </div>

        {/* 7 — Summary */}
        <aside className="co2-summary" aria-labelledby="co2-summary-title">
          <div className="card summary">
            <div className="s-store">
              <span className="lg tone tone-restaurant"><span className="brand-monogram">{props.storeName.slice(0, 2)}</span></span>
              <div className="grow">
                <b id="co2-summary-title">{props.storeName}</b>
                <div className="faint" style={{ fontSize: 14 }}>
                  {fa(count)} کالا · <Link className="link" href={props.storeHref}>ویرایش سبد</Link>
                </div>
              </div>
            </div>

            <div className="co2-lines">
              {lines.map((line) => (
                <div className="sum-row" key={line.key}>
                  <span className="ellipsis" style={{ maxWidth: "70%" }}>{fa(line.qty)}× {line.name}</span>
                  <span className="tnum">{tomanT(line.unitPrice * line.qty)}</span>
                </div>
              ))}
            </div>

            <div className="cart-sum" aria-live="polite">
              <div className="sum-row"><span>جمع اقلام</span><span className="tnum">{tomanT(totals.items)}</span></div>
              {totals.itemDiscount > 0 ? (
                <div className="sum-row green"><span>تخفیف محصولات</span><span className="tnum">−{tomanT(totals.itemDiscount)}</span></div>
              ) : null}
              <div className="sum-row">
                <span>{mode === "pickup" ? "تحویل حضوری" : "هزینه ارسال"}</span>
                <span className="tnum">{totals.delivery ? tomanT(totals.delivery) : "رایگان"}</span>
              </div>
              {couponDiscount > 0 ? (
                <div className="sum-row green"><span>کد تخفیف</span><span className="tnum">−{tomanT(couponDiscount)}</span></div>
              ) : null}
              <div className="sum-row total">
                <span>مبلغ قابل پرداخت</span>
                <span className="tnum">{tomanT(payable)}</span>
              </div>

              {props.totalsPending ? <p className="hint">در حال تأیید مبلغ از سرور…</p> : null}
              {props.totalsError ? <p className="err-msg" role="alert"><Ic n="alert" c="sm" />{props.totalsError}</p> : null}
              {props.submitError ? <p className="err-msg" role="alert"><Ic n="alert" c="sm" />{props.submitError}</p> : null}

              <button
                type="submit"
                className="btn btn-primary btn-lg btn-block"
                style={{ marginTop: 12 }}
                disabled={!!disabledReason || props.submitting}
                aria-describedby={disabledReason ? "co2-submit-reason" : undefined}
              >
                {props.submitting ? "در حال ثبت سفارش…" : props.submitLabel} <Ic n="arrowL" />
              </button>
              {disabledReason ? (
                <p className="hint" id="co2-submit-reason" role="status" style={{ textAlign: "center", margin: "8px 0 0" }}>
                  {disabledReason}
                </p>
              ) : (
                <p className="hint" style={{ textAlign: "center", margin: "8px 0 0" }}>
                  با ثبت سفارش، <Link className="link" href="/business#faq">قوانین جم</Link> را می‌پذیرید.
                </p>
              )}
              {props.footerNote}
            </div>
          </div>
        </aside>
      </div>

      {/* Fixed mobile action area; the final amount stays visible. */}
      <div className="co2-dock" role="group" aria-label="ثبت سفارش">
        <div>
          <span className="co2-dock-label">مبلغ قابل پرداخت</span>
          <b className="tnum">{tomanT(payable)}</b>
        </div>
        <button type="submit" className="btn btn-primary" disabled={!!disabledReason || props.submitting}>
          {props.submitting ? "در حال ثبت…" : props.submitLabel}
        </button>
      </div>
    </form>
  );
}

/** The server has no coupon endpoint yet; keep the explanation explicit. */
export const SERVER_COUPON_UNAVAILABLE =
  "کد تخفیف برای سفارش‌های آنلاین هنوز به سرور وصل نیست؛ مبلغ نهایی همان چیزی است که سرور تأیید می‌کند.";
