"use client";
/* تنظیمات فروشنده — اطلاعات کسب‌وکار از سرور خوانده و با PATCH ذخیره می‌شود.
   ساعات کاری و اتصال تلگرام در بک‌اند فعلی فیلد یا نقطهٔ پایانی ندارند و
   صادقانه به‌صورت «پشتیبانی‌نشده» نمایش داده می‌شوند؛ هیچ مقداری جعل نمی‌شود. */

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import PanelShell, { PTop } from "@/components/features/panel-page";
import { useCommerce } from "@/lib/commerce";
import { mediaSrc } from "@/lib/public-menu";
import Ic from "@/components/icons";

function BusinessForm({
  current,
  saveBusiness,
}: {
  current: NonNullable<ReturnType<ReturnType<typeof useCommerce>["business"]>>;
  saveBusiness: ReturnType<typeof useCommerce>["saveBusiness"];
}) {
  const [name, setName] = useState(current.name);
  const [description, setDescription] = useState(current.description || "");
  const [addressText, setAddressText] = useState(current.address_text || "");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);

  const dirty =
    name !== current.name ||
    description !== (current.description || "") ||
    addressText !== (current.address_text || "");

  /* Unsaved edits must not be lost silently when the tab closes or reloads. */
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setSaved(false);
    if (name.trim().length < 2) {
      setError("نام فروشگاه باید دست‌کم ۲ نویسه باشد.");
      nameRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
      nameRef.current?.focus({ preventScroll: true });
      return;
    }
    setBusy(true);
    try {
      await saveBusiness(current.id, {
        name: name.trim(),
        description: description.trim(),
        address_text: addressText.trim(),
      });
      setSaved(true);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "ذخیرهٔ اطلاعات ناموفق بود.");
    } finally {
      setBusy(false);
    }
  };

  const logo = mediaSrc(current.logo);

  return (
    <form className="card pad" noValidate onSubmit={submit} aria-labelledby="settings-business" aria-busy={busy}>
      <h2 id="settings-business">اطلاعات کسب‌وکار</h2>
      <p className="hint">این اطلاعات در صفحهٔ فروشگاه و منوی عمومی دیده می‌شود.</p>
      {dirty && !busy ? (
        <p className="hint" role="status">تغییرات ذخیره‌نشده دارید؛ برای ثبت، «ذخیره تغییرات» را بزنید.</p>
      ) : null}

      {error ? <p className="err-msg" role="alert"><Ic n="alert" c="sm" />{error}</p> : null}
      {saved ? <p className="hint" role="status" style={{ color: "var(--brand)" }}><Ic n="check" c="sm" /> اطلاعات ذخیره شد.</p> : null}

      <div className="form-grid" style={{ marginTop: 12 }}>
        <div className="field">
          <label htmlFor="set-name">نام فروشگاه</label>
          <input
            className="input"
            id="set-name"
            ref={nameRef}
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={160}
            required
            aria-invalid={!!error && name.trim().length < 2}
          />
        </div>
        <div className="field">
          <label>نشانی عمومی</label>
          <input className="input input-ltr" dir="ltr" value={`/m/${current.slug}`} readOnly aria-readonly="true" />
        </div>
        <div className="field full">
          <label htmlFor="set-desc">معرفی</label>
          <textarea
            className="textarea"
            id="set-desc"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            maxLength={2000}
          />
        </div>
        <div className="field full">
          <label htmlFor="set-address">نشانی متنی فروشگاه</label>
          <textarea
            className="textarea"
            id="set-address"
            value={addressText}
            onChange={(event) => setAddressText(event.target.value)}
            placeholder="جم، خیابان، کوچه و پلاک"
            maxLength={500}
          />
          <span className="hint">این نشانی در سفارش‌های تحویل حضوری و صفحهٔ فروشگاه نمایش داده می‌شود.</span>
        </div>
        <div className="field full">
          <label>نشان فروشگاه</label>
          {logo ? (
            <img className="settings-logo" src={logo} alt={`نشان ${current.name}`} width={140} height={140} decoding="async" />
          ) : (
            <p className="hint" style={{ margin: 0 }}>تصویری برای نشان ثبت نشده است. آپلود نشان در این نسخه از پنل امکان‌پذیر نیست.</p>
          )}
        </div>
      </div>

      <div className="row" style={{ marginTop: 18, justifyContent: "flex-end", gap: 10 }}>
        <button className="btn btn-primary" type="submit" disabled={busy}>
          <Ic n="check" c="sm" />{busy ? "در حال ذخیره…" : "ذخیره تغییرات"}
        </button>
      </div>
    </form>
  );
}

function BusinessInfoForm() {
  const { sid, business, saveBusiness } = useCommerce();
  const current = business(sid);
  if (!current) return <p className="rv-empty">فروشگاهی برای ویرایش انتخاب نشده است.</p>;
  return <BusinessForm key={current.id} current={current} saveBusiness={saveBusiness} />;
}

function PanelSettingsInner() {
  return (
    <>
      <PTop title="تنظیمات" sub="اطلاعات کسب‌وکار، ساعات کاری و تلگرام" />

      <BusinessInfoForm />

      <section className="card pad" id="hours" aria-labelledby="settings-hours">
        <h2 id="settings-hours">ساعات کاری</h2>
        <div className="notice amber">
          <Ic n="info" c="sm" />
          <span>
            مدل کسب‌وکار در بک‌اند فعلی فیلد ساعات کاری ندارد؛ بنابراین امکان ذخیرهٔ ساعت باز و بسته وجود ندارد و هیچ ساعتی به‌صورت نمایشی ثبت نمی‌شود.
          </span>
        </div>
        <p className="hint" style={{ marginBottom: 0 }}>
          سفارش‌های آنلاین فعلاً بر اساس زمان ثبت مشتری پذیرفته می‌شوند؛ وضعیت باز/بسته در بخش «امروز» هم به همین دلیل غیرفعال است.
        </p>
      </section>

      <section className="card pad" id="telegram" aria-labelledby="settings-telegram">
        <h2 id="settings-telegram">تلگرام</h2>
        <div className="notice blue">
          <Ic n="info" c="sm" />
          <span>
            ربات تلگرام در این نسخه اجرا نمی‌شود و اتصال فروشگاه به آن انجام نمی‌شود. مدیریت فروشگاه از همین پنل سایت است.
          </span>
        </div>
        <Link className="btn btn-ghost btn-sm" href="/panel/telegram">دیدن توضیح ربات</Link>
      </section>

      <section className="card pad" aria-labelledby="settings-security">
        <h2 id="settings-security">امنیت و حریم خصوصی</h2>
        <p className="hint" style={{ marginBottom: 0 }}>
          دسترسی پنل فقط با حساب صاحب فروشگاه ممکن است و نقش کاربر در سرور تعیین می‌شود. رمز عبور یا توکن را با کسی به اشتراک نگذارید.
        </p>
      </section>
    </>
  );
}

export default function PanelSettingsPage() {
  return (
    <PanelShell>
      <PanelSettingsInner />
    </PanelShell>
  );
}
