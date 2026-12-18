"use client";

/* =========================================================
   جم لایف — صفحهٔ خرید حضوری مشتری (/visit/[storeId])
   ثبت بازدید، صدور کد و تاریخچهٔ خرید همه از API سرور انجام
   می‌شود. کد یک‌بارمصرف فقط در پاسخ صدور برمی‌گردد و اعتبار
   آن را سرور تعیین می‌کند؛ شمارش معکوس فقط اطلاعاتی است.
   ========================================================= */

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { fa, fmtDate } from "@/lib/format";
import { useJam } from "@/lib/state";
import { useAuth } from "@/lib/auth";
import { ApiError, apiFetch } from "@/lib/api";
import { useCustomerPurchases, usePublicClubStores } from "@/lib/commerce";
import { RvHeading, RvNote } from "@/components/features/rv-parts";
import Ic from "@/components/icons";

type IssuedCode = { code: string; expires_at: string; qr_data_url: string };
type TableStatus = { id: number; status: "pending" | "confirmed" | "expired" | "revoked"; expires_at: string; amount_toman: number | null; provider_verified: false };

export default function VisitClient({ storeId }: { storeId: string }) {
  const businessId = Number(storeId);
  const validId = Number.isInteger(businessId) && businessId > 0;
  const { toast } = useJam();
  const { ready: authReady, isAuthenticated } = useAuth();
  const stores = usePublicClubStores();
  const purchases = useCustomerPurchases();
  const [code, setCode] = useState<IssuedCode | null>(null);
  const [now, setNow] = useState(Date.now());
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [requestStatus, setRequestStatus] = useState<TableStatus | null>(null);
  const [trackingError, setTrackingError] = useState("");

  const store = useMemo(() => stores.data.find((s) => s.id === businessId), [stores.data, businessId]);

  useEffect(() => {
    if (!code) return;
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [code]);

  const recordVisit = useCallback(async () => {
    if (!validId || !isAuthenticated) return;
    try {
      await apiFetch(`/commerce/club/businesses/${businessId}/visit/`, { method: "POST", body: {} });
    } catch {
      /* بازدید نباید صفحه را بشکند */
    }
  }, [businessId, validId, isAuthenticated]);

  useEffect(() => {
    if (authReady) recordVisit();
  }, [authReady, recordVisit]);

  const mine = useMemo(
    () => purchases.purchases.filter((p) => p.business_id === businessId),
    [purchases.purchases, businessId],
  );

  // Recover a still-pending manual request after reload, but do not create one
  // merely by opening or scanning a store link.
  useEffect(() => {
    if (!validId || !isAuthenticated) { setRequestStatus(null); return; }
    let active = true;
    setRequestStatus(null);
    apiFetch<{request: TableStatus | null}>(`/commerce/club/businesses/${businessId}/table-requests/`)
      .then((result) => { if (active && result.request) setRequestStatus((current) => current ?? result.request); })
      .catch(() => { /* The user can still start or retry manually. */ });
    return () => { active = false; };
  }, [businessId, validId, isAuthenticated]);

  const requestStatusId = requestStatus?.id;
  const requestStatusState = requestStatus?.status;

  useEffect(() => {
    if (!isAuthenticated || requestStatusState !== "pending" || requestStatusId === undefined) return;
    const id = requestStatusId;
    let active = true;
    let inFlight = false;
    const check = async () => {
      if (inFlight || document.visibilityState === "hidden") return;
      inFlight = true;
      try {
        const result = await apiFetch<TableStatus>(`/commerce/club/businesses/${businessId}/table-requests/${id}/`);
        if (active) { setRequestStatus(result); setTrackingError(""); }
      } catch {
        if (active) setTrackingError("دریافت وضعیت ممکن نشد؛ اتصال را بررسی کن. وضعیت ثبت خرید نامشخص است.");
      } finally { inFlight = false; }
    };
    void check();
    const timer = setInterval(check, 5000);
    document.addEventListener("visibilitychange", check);
    return () => { active = false; clearInterval(timer); document.removeEventListener("visibilitychange", check); };
  }, [businessId, isAuthenticated, requestStatusId, requestStatusState]);

  const refreshPurchases = purchases.refresh;
  useEffect(() => {
    if (requestStatusState === "confirmed" || requestStatusState === "revoked") {
      void refreshPurchases();
    }
  }, [requestStatusState, refreshPurchases]);

  const issue = async () => {
    setErr("");
    setBusy(true);
    try {
      const res = await apiFetch<IssuedCode>(
        `/commerce/club/businesses/${businessId}/codes/`,
        { method: "POST", body: {} },
      );
      setCode(res);
      toast("کد صادر شد؛ فقط تا پنج دقیقه معتبر است.");
    } catch (x) {
      setErr(x instanceof ApiError ? x.message : "صدور کد ناموفق بود.");
    } finally {
      setBusy(false);
    }
  };

  const requestSeller = async () => {
    setErr(""); setBusy(true);
    try {
      const res = await apiFetch<{id: number; created: boolean; expires_at: string}>(`/commerce/club/businesses/${businessId}/table-requests/`, {method: "POST", body: {}});
      setTrackingError("");
      setRequestStatus({id: res.id, status: "pending", expires_at: res.expires_at, amount_toman: null, provider_verified: false});
    } catch (x) {
      setErr(x instanceof ApiError ? x.message : "ارسال درخواست ناموفق بود.");
    } finally { setBusy(false); }
  };

  const copyCode = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast("کد کپی شد.");
    } catch {
      toast("کد را از روی صفحه وارد کن.", "err");
    }
  };

  if (!validId) {
    return (
      <div className="container rv">
        <section className="rv-card">
          <h1>این فروشگاه در باشگاه ثبت نشده است</h1>
          <p>شناسهٔ فروشگاه باید از فهرست باشگاه انتخاب شود.</p>
          <Link className="btn btn-primary" href="/club">رفتن به باشگاه</Link>
        </section>
      </div>
    );
  }

  return (
    <div className="container rv c7-customer">
      <nav className="crumbs" aria-label="مسیر">
        <Link href="/">بازار جم</Link>
        <Ic n="chevL" c="sm" />
        <Link href="/club">باشگاه حضوری</Link>
        <Ic n="chevL" c="sm" />
        <span>{store?.name || "فروشگاه"}</span>
      </nav>
      <RvHeading
        over="خرید حضوری در باشگاه"
        title={store?.name || "فروشگاه باشگاه"}
        text="پرداخت با درگاه جم‌لایف هنوز فعال نیست. فعلاً مبلغ را مستقیم به فروشگاه بپرداز."
      />
      <RvNote>
        خرید نقدی یا با کارت‌خوان به ثبت در جم‌لایف نیاز ندارد و شامل تخفیف سکه‌ای یا کارمزد یک‌درصدی جم‌لایف نمی‌شود.
      </RvNote>

      {stores.loading ? <p className="rv-empty">در حال دریافت اطلاعات فروشگاه…</p> : null}
      {!stores.loading && !store ? (
        <section className="rv-card">
          <h2>فروشگاه عضو فعال باشگاه نیست</h2>
          <p>یا فروشگاه حذف/غیرفعال شده است یا عضویت آن فعال نیست.</p>
          <Link className="btn btn-ghost" href="/club">بازگشت به فهرست باشگاه</Link>
        </section>
      ) : null}

      {store ? (
        <section className="rv-card">
          <span className="c7-tag">{store.offer || "عضو باشگاه"}</span>
          <h2>ثبت اختیاری خرید حضوری</h2>
          <p>بعد از پرداخت مستقیم، اگر می‌خواهی خریدت در جم‌لایف ثبت شود، یک درخواست برای فروشنده بفرست.</p>

          {!authReady ? <p className="rv-empty">در حال بررسی نشست…</p> : null}
          {authReady && !isAuthenticated ? (
            <>
              <p className="c7-small">برای دریافت کد و ثبت خرید، با شمارهٔ موبایل وارد شوید.</p>
              <Link className="btn btn-primary" href={`/login?next=${encodeURIComponent(`/visit/${businessId}`)}`}>ورود / ثبت‌نام</Link>
            </>
          ) : null}

          {isAuthenticated ? (
            <>
              <button type="button" className="btn btn-primary" onClick={requestSeller} disabled={busy || requestStatus?.status === "pending"}>
                {busy ? "در حال ارسال…" : requestStatus?.status === "pending" ? "در انتظار تأیید فروشنده" : "درخواست ثبت خرید پرداخت‌شده"}
              </button>
              {requestStatus?.status === "pending" ? <p role="status">درخواست ارسال شد؛ فروشنده پس از بررسی دریافت پول آن را تأیید می‌کند.</p> : null}
              {requestStatus?.status === "confirmed" ? <p role="status">فروشنده خرید {requestStatus.amount_toman != null ? `${fa(requestStatus.amount_toman)} تومانی` : ""} را ثبت کرد. این تأیید بانکی نیست.</p> : null}
              {requestStatus?.status === "expired" ? <p role="status">درخواست منقضی شد؛ در صورت نیاز درخواست تازه بفرست.</p> : null}
              {requestStatus?.status === "revoked" ? <p role="status">ثبت خرید توسط فروشنده لغو شده است.</p> : null}
              {trackingError ? <p className="c7-error" role="alert">{trackingError}</p> : null}
              <p className="c7-small">اسکن یا ارسال درخواست، پرداخت یا خرید تأییدشده نیست؛ فروشنده دریافت پول را جداگانه بررسی می‌کند.</p>
              <details><summary>روش جایگزین: کد یک‌بارمصرف</summary>
              {code && new Date(code.expires_at).getTime() > now ? (
                <>
                  <img src={code.qr_data_url} alt="کد خرید برای اسکن فروشنده" width={192} height={192} style={{display: "block", background: "white", padding: 8, margin: "0 auto 12px"}} />
                  <code className="c7-code" dir="ltr">{code.code}</code>
                  <p className="c7-small">
                    اعتبار تا {new Date(code.expires_at).toLocaleTimeString("fa-IR")} (
                    {Math.max(0, Math.round((new Date(code.expires_at).getTime() - now) / 1000))} ثانیه) · فقط {store.name}
                  </p>
                  <div className="c7-actions">
                    <button type="button" className="btn btn-ghost" onClick={() => copyCode(code.code)}>کپی کد</button>
                  </div>
                </>
              ) : (
                <div className="c7-actions">
                  <button type="button" className="btn btn-primary" onClick={issue} disabled={busy}>
                    {busy ? "در حال صدور…" : "دریافت کد بعد از خرید"}
                  </button>
                </div>
              )}
              {code && new Date(code.expires_at).getTime() <= now ? (
                <p className="c7-error" role="alert">کد قبلی منقضی شده است؛ کد تازه بگیر.</p>
              ) : null}
              </details>
              <p className="c7-error" role="alert">{err}</p>
              <p className="c7-small">
                ثبت دستی خرید تخفیف یا کارمزد جم‌لایف ندارد.
              </p>
            </>
          ) : null}
        </section>
      ) : null}

      {isAuthenticated ? (
        <section className="rv-card">
          <h2>رسید خریدهای حضوری من</h2>
          {purchases.loading ? <p className="rv-empty">در حال دریافت…</p> : null}
          {purchases.error ? <p className="c7-error" role="alert">{purchases.error}</p> : null}
          {mine.length ? (
            mine.map((t) => (
              <div className="rv-line" key={t.id}>
                <div>
                  <b>خرید {t.status === "confirmed" ? "تأییدشده" : "لغوشده"}</b>
                  <small>
                    {new Date(t.confirmed_at).toLocaleString("fa-IR", { dateStyle: "medium", timeStyle: "short" })} · کد …{t.code_hint}
                    {t.amount_toman != null ? ` · ${fa(t.amount_toman)} تومان` : " · مبلغ ثبت نشده"}
                    {t.perk ? ` · ${t.perk}` : ""}
                  </small>
                </div>
                <span>پورسانت حضوری: صفر</span>
              </div>
            ))
          ) : (
            !purchases.loading ? <p>هنوز خریدی تأیید نشده است.</p> : null
          )}
        </section>
      ) : null}

      <p className="c7-small">اشتراک فروشنده پولی است؛ مشتری برای دریافت کد نیاز به خرید اشتراک ندارد.</p>
      <p className="c7-small">امروز: {fmtDate(Date.now())} — رکوردها سمت سرور نگهداری می‌شوند.</p>
    </div>
  );
}
