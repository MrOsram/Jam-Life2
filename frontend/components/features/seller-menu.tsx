"use client";
import {MenuImport} from "./menu-import";

/* Real menu editor: products, categories, availability and quick price edits.
   Every change is a PATCH to the existing products/menus endpoints and the list
   is re-read from the server afterwards. */

import { useEffect, useMemo, useState } from "react";
import { EmptyBlock, PTop, usePanelSid } from "@/components/features/panel-page";
import { useSellerMenu } from "@/lib/commerce";
import { fa, enD, tomanT } from "@/lib/format";
import Ic from "@/components/icons";

const parsePrice = (raw: string) => {
  const normalized = enD(raw.trim()).replace(/[٬,]/g, "");
  return /^\d{1,10}$/.test(normalized) ? Number(normalized) : NaN;
};

export function SellerMenuEditor() {
  const { sid } = usePanelSid();
  const { menus, categories, products, loading, error, refresh, setMenuActive, updateProduct } = useSellerMenu(sid);
  const [category, setCategory] = useState<number | "all">("all");
  const [busy, setBusy] = useState<number | null>(null);
  const [actionError, setActionError] = useState("");
  const [actionNote, setActionNote] = useState("");

  const categoryName = useMemo(
    () => new Map(categories.map((item) => [item.id, item.name])),
    [categories],
  );

  const visible = category === "all" ? products : products.filter((product) => product.category === category);

  /* A price is saved when the input loses focus. Warn if the page is closed
     while that request is still in flight so a save cannot disappear silently. */
  useEffect(() => {
    if (busy === null) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [busy]);

  const run = async (productId: number, action: () => Promise<void>, message: string, done?: string) => {
    setBusy(productId);
    setActionError("");
    setActionNote("");
    try {
      await action();
      if (done) setActionNote(done);
      return true;
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : message);
      return false;
    } finally {
      setBusy(null);
    }
  };

  /* The price is committed once, on blur or Enter. On failure the input is put
     back to the stored value so the row never shows a price the server rejected. */
  const commitPrice = (productId: number, current: number, raw: string, input: HTMLInputElement) => {
    const value = parsePrice(raw);
    if (!Number.isFinite(value) || value < 1) {
      setActionError("قیمت باید یک عدد صحیح مثبت به تومان باشد.");
      input.value = fa(current);
      return;
    }
    if (value === current) return;
    input.value = fa(value);
    void run(
      productId,
      () => updateProduct(productId, { price_toman: value }),
      "ذخیرهٔ قیمت ناموفق بود.",
      "قیمت ذخیره شد.",
    ).then((ok) => { if (!ok) input.value = fa(current); });
  };

  return (
    <>
      <PTop
        title="منو"
        sub="محصولات، دسته‌بندی‌ها، موجودی و قیمت — همه از سرور خوانده و روی سرور ذخیره می‌شوند."
        actions={
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => void refresh()} disabled={loading}>
            <Ic n="refresh" c="sm" />به‌روزرسانی
          </button>
        }
      />

      {error ? <p className="c7-error" role="alert">{error}</p> : null}
      {actionError ? <p className="c7-error" role="alert">{actionError}</p> : null}
      <p className="sr" role="status" aria-live="polite">{actionNote}</p>
      {categories.length>0&&<MenuImport key={sid} categories={categories} refresh={refresh}/>}
      {loading ? <p className="rv-empty">در حال دریافت منو…</p> : null}

      {menus.length ? (
        <section className="card pad" aria-labelledby="seller-menu-publish">
          <h2 id="seller-menu-publish">انتشار منو</h2>
          <div className="row" style={{ gap: 14, flexWrap: "wrap" }}>
            {menus.map((menu) => (
              <label key={menu.id} className="chk">
                <span className="switch">
                  <input
                    type="checkbox"
                    checked={menu.is_active}
                    disabled={busy === menu.id}
                    onChange={(event) =>
                      void run(
                        menu.id,
                        () => setMenuActive(menu.id, event.target.checked),
                        "تغییر انتشار منو ناموفق بود.",
                        event.target.checked ? "منو منتشر شد." : "منو از انتشار خارج شد.",
                      )
                    }
                  />
                  <span />
                </span>
                {menu.title} {menu.is_active ? "(منتشرشده)" : "(منتشرنشده)"}
              </label>
            ))}
          </div>
          <p className="hint" style={{ marginBottom: 0 }}>
            انتشار منو به اشتراک فعال منوی دیجیتال نیاز دارد؛ در صورت نبود اشتراک، سرور درخواست را رد می‌کند.
          </p>
        </section>
      ) : null}

      {!loading && !menus.length ? (
        <div className="card">
          <EmptyBlock
            icon="layers"
            title="منویی برای این فروشگاه ثبت نشده است"
            desc="پس از ساخت منو، محصولات و قیمت‌ها همین‌جا قابل ویرایش هستند."
          />
        </div>
      ) : null}

      {menus.length ? (
        <section className="card" id="categories" aria-labelledby="seller-products-title">
          <div className="seller-menu-head">
            <h2 id="seller-products-title">محصولات ({fa(products.length)})</h2>
            <div className="chips">
              <button type="button" className={`chip${category === "all" ? " on" : ""}`} aria-pressed={category === "all"} onClick={() => setCategory("all")}>
                همه
              </button>
              {categories.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`chip${category === item.id ? " on" : ""}`}
                  aria-pressed={category === item.id}
                  onClick={() => setCategory(item.id)}
                >
                  {item.name}
                </button>
              ))}
            </div>
          </div>

          {visible.length ? (
            <div className="tbl-wrap">
              <div className="ux-table-scroll" tabIndex={0} role="region" aria-label="جدول محصولات؛ برای دیدن ستون‌ها به چپ و راست حرکت کنید">
                <table className="tbl resp">
                  <thead>
                    <tr>
                      <th>محصول</th>
                      <th>دسته‌بندی</th>
                      <th>قیمت (تومان)</th>
                      <th>موجود</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visible.map((product) => (
                      <tr key={product.id} className={product.is_available ? "" : "na"}>
                        <td className="c-name">
                          <b>{product.name}</b>
                          {product.description ? (
                            <div className="faint ellipsis" style={{ fontSize: 14, maxWidth: 280 }}>{product.description}</div>
                          ) : null}
                        </td>
                        <td className="c-cat"><span className="pill gray">{categoryName.get(product.category) || "—"}</span></td>
                        <td className="c-price">
                          <label className="sr" htmlFor={`seller-price-${product.id}`}>قیمت {product.name}</label>
                          <input
                            className="price-in"
                            id={`seller-price-${product.id}`}
                            inputMode="numeric"
                            defaultValue={fa(product.price_toman)}
                            key={`${product.id}-${product.price_toman}`}
                            disabled={busy === product.id}
                            onBlur={(event) => commitPrice(product.id, product.price_toman, event.target.value, event.target)}
                            onKeyDown={(event) => {
                              if (event.key === "Enter") (event.target as HTMLInputElement).blur();
                            }}
                          />
                          <span className="hint tnum">{tomanT(product.price_toman)}</span>
                        </td>
                        <td className="c-av">
                          <label className="switch" title="موجودی">
                            <input
                              type="checkbox"
                              checked={product.is_available}
                              disabled={busy === product.id}
                              aria-label={`موجود بودن ${product.name}`}
                              onChange={(event) =>
                                void run(
                                  product.id,
                                  () => updateProduct(product.id, { is_available: event.target.checked }),
                                  "تغییر موجودی ناموفق بود.",
                                  event.target.checked ? "محصول موجود شد." : "محصول ناموجود شد.",
                                )
                              }
                            />
                            <span />
                          </label>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <EmptyBlock icon="layers" title="محصولی در این دسته نیست" />
          )}
        </section>
      ) : null}
    </>
  );
}
