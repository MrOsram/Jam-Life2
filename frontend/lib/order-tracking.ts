/* Pure order-tracking helpers. The state machine itself lives in the backend
   (ALLOWED_TRANSITIONS) and the customer-facing stage order reuses FLOW/STATUS
   from lib/data.ts, so no second machine is introduced here. */

import { ACTIVE_STATUS, FLOW, STATUS } from "./data";

export type TrackingMode = "delivery" | "pickup";

export const FAILED_STATUSES = ["rejected", "canceled", "refunded"] as const;

export function isFailedStatus(status: string): boolean {
  return (FAILED_STATUSES as readonly string[]).includes(status);
}

export function isActiveStatus(status: string): boolean {
  return ACTIVE_STATUS.includes(status);
}

export function flowFor(mode: TrackingMode): string[] {
  return FLOW[mode];
}

/** Position of a status in the customer flow; -1 for failed/unknown statuses. */
export function stageIndex(status: string, mode: TrackingMode): number {
  return flowFor(mode).indexOf(status);
}

export type StageState = "done" | "current" | "todo";

export type TrackingStage = {
  status: string;
  label: string;
  short: string;
  index: number;
  state: StageState;
};

export function stages(status: string, mode: TrackingMode): TrackingStage[] {
  const flow = flowFor(mode);
  const current = stageIndex(status, mode);
  const finished = status === "done";
  return flow.map((key, index) => {
    let state: StageState = "todo";
    if (finished) state = "done";
    else if (current >= 0 && index < current) state = "done";
    else if (current >= 0 && index === current) state = "current";
    return {
      status: key,
      label: STATUS[key]?.t ?? key,
      short: STATUS[key]?.short ?? key,
      index,
      state,
    };
  });
}

/** 0..100 progress across the flow, used by the schematic route. */
export function progressPercent(status: string, mode: TrackingMode): number {
  if (status === "done") return 100;
  const flow = flowFor(mode);
  const index = stageIndex(status, mode);
  if (index < 0) return 0;
  return Math.round((index / (flow.length - 1)) * 100);
}

/** Deterministic display value; the backend issues no pickup code yet. */
export function pickupCode(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return String(1000 + (hash % 9000));
}

export function trackingMessage(status: string, mode: TrackingMode): string {
  switch (status) {
    case "placed":
      return "سفارش ثبت شد و منتظر تأیید فروشگاه است؛ نیازی به ثبت دوباره نیست.";
    case "accepted":
      return "فروشگاه سفارش را پذیرفت و آماده‌سازی به‌زودی آغاز می‌شود.";
    case "preparing":
      return mode === "pickup"
        ? "سفارش در حال آماده‌سازی است؛ پس از آماده شدن، کد تحویل را به فروشگاه اعلام کنید."
        : "سفارش در حال آماده‌سازی است و پس از آن برای ارسال تحویل پیک می‌شود.";
    case "ready":
      return "سفارش آماده است؛ با کد تحویل به فروشگاه مراجعه کنید.";
    case "sent":
      return "سفارش تحویل پیک شده و در راه است.";
    case "done":
      return "سفارش تحویل شد. ممنون که از جم سفارش دادید.";
    case "rejected":
      return "فروشگاه امکان انجام این سفارش را نداشت؛ سفارش رد شده است.";
    case "canceled":
      return "این سفارش لغو شده است و مراحل آماده‌سازی ادامه ندارد.";
    case "refunded":
      return "این سفارش مرجوع شده است.";
    default:
      return "وضعیت این سفارش در دسترس نیست.";
  }
}

export type Steps = { status: string; at: string | number }[];

/** History as received from the backend, de-duplicated, in chronological order. */
export function timelineEntries(history: Steps | undefined): Steps {
  const out: Steps = [];
  for (const entry of history || []) {
    if (!entry || !entry.status) continue;
    const previous = out[out.length - 1];
    if (previous && previous.status === entry.status) continue;
    out.push(entry);
  }
  return out;
}

/** Cancellation is only offered while the order has not left the store. */
export function canCustomerCancel(status: string, backendSupportsCancel: boolean): boolean {
  if (!backendSupportsCancel) return false;
  return ["placed", "accepted", "preparing"].includes(status);
}

export type EtaInput = {
  status: string;
  mode: TrackingMode;
  prepMinutes?: number;
  preferredTime?: string;
};

/** Text-only estimate; it never pretends to be live GPS or provider data. */
export function etaText({ status, mode, prepMinutes, preferredTime }: EtaInput): string {
  if (preferredTime) return `زمان درخواستی: ${preferredTime}`;
  if (status === "done") return "تحویل شده";
  if (status === "rejected" || status === "canceled" || status === "refunded") return "پایان‌یافته";
  const prep = prepMinutes && prepMinutes > 0 ? prepMinutes : undefined;
  if (status === "placed") return "پس از تأیید فروشگاه مشخص می‌شود";
  if (status === "accepted") return prep ? `حدود ${prep} دقیقه آماده‌سازی` : "در انتظار شروع آماده‌سازی";
  if (status === "preparing") return prep ? `حدود ${prep} دقیقه تا آماده شدن` : "در حال آماده‌سازی";
  if (status === "ready") return mode === "pickup" ? "همین حالا آمادهٔ تحویل است" : "آمادهٔ تحویل به پیک";
  if (status === "sent") return "در مسیر شما";
  return "";
}
