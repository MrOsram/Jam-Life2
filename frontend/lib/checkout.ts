/* Pure checkout rules shared by the demo and server-backed checkout screens.
   Nothing here talks to the network; the server stays authoritative for prices
   and order creation. */

export type CheckoutMode = "delivery" | "pickup";
export type CheckoutWhen = "now" | "later";
export type CheckoutPayment = "online" | "offline";

export type CheckoutValues = {
  mode: CheckoutMode;
  addressId: string;
  name: string;
  phone: string;
  when: CheckoutWhen;
  slot: string;
  payment: CheckoutPayment;
  note: string;
  couponInput: string;
  coupon: string | null;
};

export type CheckoutField = "name" | "phone" | "address" | "slot";
export type CheckoutErrors = Partial<Record<CheckoutField, string>>;

/** Drafts survive a reload in the same tab, exactly like the cart does. */
export const CHECKOUT_DRAFT_KEY = "jam.checkout.draft.v1";

export const FIELD_ORDER: CheckoutField[] = ["name", "phone", "address", "slot"];

export const FIELD_IDS: Record<CheckoutField, string> = {
  name: "co-name",
  phone: "co-phone",
  address: "co-address",
  slot: "co-slot",
};

export const FIELD_LABELS: Record<CheckoutField, string> = {
  name: "نام و نام خانوادگی",
  phone: "شماره موبایل",
  address: "آدرس تحویل",
  slot: "زمان تحویل",
};

export function emptyCheckoutValues(mode: CheckoutMode = "delivery"): CheckoutValues {
  return {
    mode,
    addressId: "",
    name: "",
    phone: "",
    when: "now",
    slot: "",
    payment: "offline",
    note: "",
    couponInput: "",
    coupon: null,
  };
}

/** Persian/Arabic digits are accepted, then normalised to Latin digits. */
export function normalizePhone(raw: string): string {
  return String(raw || "")
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[\s()-]/g, "")
    .trim();
}

export function validateCheckout(
  values: CheckoutValues,
  options: { requiresAddress: boolean; scheduledAvailable: boolean },
): CheckoutErrors {
  const errors: CheckoutErrors = {};
  if (values.name.trim().length < 3) errors.name = "نام و نام خانوادگی را کامل وارد کنید.";
  if (!/^09\d{9}$/.test(normalizePhone(values.phone))) {
    errors.phone = "شمارهٔ موبایل باید ۱۱ رقم و با ۰۹ شروع شود.";
  }
  if (options.requiresAddress && !values.addressId) {
    errors.address = "برای ارسال، یک آدرس تحویل انتخاب یا ثبت کنید.";
  }
  if (options.scheduledAvailable && values.when === "later" && !values.slot.trim()) {
    errors.slot = "یک بازهٔ زمانی انتخاب کنید.";
  }
  return errors;
}

export function firstInvalidField(errors: CheckoutErrors): CheckoutField | null {
  return FIELD_ORDER.find((field) => !!errors[field]) ?? null;
}

export type CheckoutTotals = {
  items: number;
  itemDiscount: number;
  delivery: number;
  couponDiscount: number;
  total: number;
};

const positive = (value: number) => (Number.isFinite(value) && value > 0 ? Math.round(value) : 0);

/**
 * `itemsIncludeDiscount` is true for the demo cart, whose line totals already
 * use discounted prices, so the informational saving is never subtracted twice.
 * A server quote sends the gross subtotal and a separate discount instead.
 */
export function checkoutTotals(
  items: number,
  itemDiscount: number,
  delivery: number,
  couponDiscount: number,
  itemsIncludeDiscount = true,
): CheckoutTotals {
  const safeItems = positive(items);
  const safeDiscount = positive(itemDiscount);
  const safeDelivery = positive(delivery);
  const goods = Math.max(0, itemsIncludeDiscount ? safeItems : safeItems - safeDiscount);
  const safeCoupon = Math.min(positive(couponDiscount), goods + safeDelivery);
  return {
    items: safeItems,
    itemDiscount: safeDiscount,
    delivery: safeDelivery,
    couponDiscount: safeCoupon,
    total: Math.max(0, goods + safeDelivery - safeCoupon),
  };
}

/** Server-side coupon support does not exist yet; the demo store uses codes. */
export function couponDiscountFor(
  items: number,
  rule: { pct: number; max: number } | undefined,
): number {
  if (!rule) return 0;
  const base = positive(items);
  return Math.min(Math.round((base * rule.pct) / 100 / 1000) * 1000, Math.round(rule.max));
}

export function saveDraft(values: CheckoutValues, storage?: Pick<Storage, "setItem"> | null): void {
  const target = storage ?? (typeof window !== "undefined" ? window.sessionStorage : null);
  if (!target) return;
  try {
    target.setItem(CHECKOUT_DRAFT_KEY, JSON.stringify(values));
  } catch {
    /* Private mode and full quotas must not break checkout. */
  }
}

export function loadDraft(storage?: Pick<Storage, "getItem"> | null): CheckoutValues | null {
  const target = storage ?? (typeof window !== "undefined" ? window.sessionStorage : null);
  if (!target) return null;
  try {
    const raw = target.getItem(CHECKOUT_DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CheckoutValues>;
    if (!parsed || typeof parsed !== "object") return null;
    const base = emptyCheckoutValues();
    return {
      ...base,
      mode: parsed.mode === "pickup" ? "pickup" : "delivery",
      addressId: typeof parsed.addressId === "string" ? parsed.addressId : "",
      name: typeof parsed.name === "string" ? parsed.name : "",
      phone: typeof parsed.phone === "string" ? parsed.phone : "",
      when: parsed.when === "later" ? "later" : "now",
      slot: typeof parsed.slot === "string" ? parsed.slot : "",
      payment: parsed.payment === "online" ? "online" : "offline",
      note: typeof parsed.note === "string" ? parsed.note : "",
      couponInput: typeof parsed.couponInput === "string" ? parsed.couponInput : "",
      coupon: typeof parsed.coupon === "string" ? parsed.coupon : null,
    };
  } catch {
    return null;
  }
}

export function clearDraft(storage?: Pick<Storage, "removeItem"> | null): void {
  const target = storage ?? (typeof window !== "undefined" ? window.sessionStorage : null);
  if (!target) return;
  try {
    target.removeItem(CHECKOUT_DRAFT_KEY);
  } catch {
    /* ignore */
  }
}
