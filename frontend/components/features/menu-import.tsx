"use client";
import { useState } from "react";
import { apiFetch } from "@/lib/api";
import { parseMenu } from "@/lib/menu-import";
import { tomanT } from "@/lib/format";
export function MenuImport({
  categories,
  refresh,
}: {
  categories: { id: number; name: string }[];
  refresh: () => Promise<void>;
}) {
  const [text, write] = useState("");
  const [result, preview] = useState<ReturnType<typeof parseMenu>>();
  const [category, choose] = useState("");
  const [busy, lock] = useState(false);
  const [note, report] = useState("");
  const [image, upload] = useState<File>();
  async function save(i: number) {
    if (!result || busy || !categories.some((c) => String(c.id) === category))
      return;
    lock(true);
    report("");
    const draft = result.drafts[i];
    const body = new FormData();
    body.set("category", category);
    body.set("is_available", "false");
    for (const [k, v] of Object.entries(draft)) body.set(k, String(v));
    if (image) body.set("image", image);
    try {
      await apiFetch("/products/", { method: "POST", body });
      preview({
        ...result,
        drafts: result.drafts.filter((_, index) => i !== index),
      });
      report(draft.name + " به‌صورت غیرفعال ذخیره شد.");
      upload(undefined);
      await refresh();
    } catch (error) {
      report(
        error instanceof Error
          ? error.message
          : "وضعیت ذخیره نامشخص است. فهرست را بررسی کنید.",
      );
    } finally {
      lock(false);
    }
  }
  return (
    <details className="card" style={{ padding: 20, marginBottom: 16 }}>
      <summary>افزودن محصول از متن فارسی</summary>
      <p>هر نام و قیمت را با «تومان» بنویسید. نمونه: لاته ۱۷۰ هزار تومان</p>
      <textarea
        style={{
          width: "100%",
          border: "1px solid #adbcb5",
          padding: 12,
          borderRadius: 12,
        }}
        aria-label="متن محصولات"
        maxLength={4000}
        disabled={busy}
        value={text}
        onChange={(e) => {
          write(e.target.value);
          preview(undefined);
          report("");
          upload(undefined);
        }}
      />
      <button
        className="btn btn-soft"
        disabled={busy || !text.trim()}
        onClick={() => {
          preview(parseMenu(text));
          report("");
          upload(undefined);
        }}
      >
        پیش‌نمایش
      </button>
      {result && (
        <>
          <p>
            محصولات با تأیید شما غیرفعال ثبت می‌شوند. برای انتشار، موجودی را
            فعال کنید.
          </p>
          {result.unresolved.length > 0 && (
            <p>بخش‌های تشخیص‌داده‌نشده: {result.unresolved.join("، ")}</p>
          )}
          {result.drafts.length > 0 && (
            <select
              disabled={busy}
              value={category}
              onChange={(e) => choose(e.target.value)}
            >
              <option value="">انتخاب دسته‌بندی</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          )}
          {result.drafts.length === 1 && (
            <label>
              تصویر فروشنده
              <input
                type="file"
                disabled={busy}
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => upload(e.target.files?.[0])}
              />
            </label>
          )}
          {result.drafts.map((d, i) => (
            <div className="cp-controls" key={d.name}>
              <b>{d.name}</b>
              {tomanT(d.price_toman)} {d.description}
              <button
                disabled={busy || !category}
                className="btn btn-primary"
                onClick={() => void save(i)}
              >
                تأیید و افزودن
              </button>
            </div>
          ))}
        </>
      )}
      <p role="status">{note}</p>
    </details>
  );
}
