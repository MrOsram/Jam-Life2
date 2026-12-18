"use client";

/* Product detail sheet. Option groups are demo data; products without options
   (including every API product) simply show description, note and quantity.
   Nothing here bypasses the existing cart or checkout contracts. */

import { useEffect, useMemo, useState } from "react";
import { discPct, productPhoto, type Product, type ProductOptionGroup, type Store } from "@/lib/data";
import { fa, tomanT } from "@/lib/format";
import type { CartOption } from "@/lib/state";
import { useJam } from "@/lib/state";
import { useAddToCart } from "@/components/features/add-to-cart";
import Ic from "@/components/icons";

export function ProductSheet({ s, p, onClose }: { s: Store; p: Product; onClose: () => void }) {
  const { toast } = useJam();
  const add = useAddToCart();
  const [qty, setQty] = useState(1);
  const [selected, setSelected] = useState<Record<string, string[]>>({});
  const [note, setNote] = useState("");
  const photo = productPhoto(p, s.id);
  const pct = discPct(p);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const groups = useMemo(() => p.options || [], [p.options]);
  const chosen = useMemo(() => {
    const out: CartOption[] = [];
    for (const g of groups) {
      for (const id of selected[g.id] || []) {
        const c = g.choices.find((x) => x.id === id);
        if (c) out.push({ group: g.name, choice: c.name, price: c.price });
      }
    }
    return out;
  }, [groups, selected]);

  const unit = p.price + chosen.reduce((a, o) => a + o.price, 0);
  const total = unit * qty;
  const groupsOk = groups.every((g) => (selected[g.id] || []).length >= g.min);

  const toggle = (g: ProductOptionGroup, id: string) => {
    setSelected((prev) => {
      const cur = prev[g.id] || [];
      let next: string[];
      if (g.max === 1) next = cur.includes(id) ? [] : [id];
      else if (cur.includes(id)) next = cur.filter((x) => x !== id);
      else next = cur.length >= g.max ? [...cur.slice(1), id] : [...cur, id];
      return { ...prev, [g.id]: next };
    });
  };

  const submit = () => {
    if (!p.available || !groupsOk) return;
    if (add(s.id, p.id, qty, chosen, note.trim() || undefined)) {
      toast("به سبد اضافه شد", "ok", { label: "مشاهده سبد", href: "/cart" });
      onClose();
    }
  };

  return (
    <div className="sheet-layer" role="dialog" aria-modal="true" aria-labelledby="pds-title">
      <button type="button" className="sheet-backdrop" aria-label="بستن جزئیات" onClick={onClose} />
      <div className="sheet pds">
        <div className="sheet-head">
          <h2 id="pds-title">جزئیات محصول</h2>
          <button type="button" className="app-icon-btn" aria-label="بستن" onClick={onClose}><Ic n="x" /></button>
        </div>
        <div className="pds-body">
          <div className="pds-hero">
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photo} alt="" />
            ) : (
              <span className={`pds-hero-ph tone tone-${s.tone}`}><Ic n={p.em ? "pkg" : "utensils"} /></span>
            )}
            {pct ? <span className="ms-discount">٪{fa(pct)}</span> : null}
          </div>
          <div className="pds-title">
            <div>
              <h3>{p.name}</h3>
              <p>{p.details || p.desc || "توضیحی برای این محصول ثبت نشده است."}</p>
            </div>
            <span className="pds-price">
              {p.old > p.price ? <s>{fa(p.old)}</s> : null}
              <b>{fa(p.price)} <small>تومان</small></b>
            </span>
          </div>

          {groups.map((g) => {
            const cur = selected[g.id] || [];
            return (
              <fieldset className="pds-group" key={g.id}>
                <legend>
                  <span>{g.name}</span>
                  <small className={g.required ? "req" : ""}>
                    {g.required ? "الزامی" : "اختیاری"}
                    {g.max > 1 ? ` · حداکثر ${fa(g.max)}` : ""}
                  </small>
                </legend>
                <div className="pds-choices">
                  {g.choices.map((c) => {
                    const on = cur.includes(c.id);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        className={`pds-choice${on ? " on" : ""}`}
                        aria-pressed={on}
                        onClick={() => toggle(g, c.id)}
                      >
                        <span className={`m-radio${on ? " on" : ""}`} />
                        <span className="grow">{c.name}</span>
                        {c.price ? <span className="tnum">+{tomanT(c.price)}</span> : <span className="faint">رایگان</span>}
                      </button>
                    );
                  })}
                </div>
                {g.min > 0 && cur.length < g.min ? <p className="pds-error">حداقل {fa(g.min)} انتخاب لازم است.</p> : null}
              </fieldset>
            );
          })}

          <label className="pds-note">
            <span>یادداشت برای فروشنده</span>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} rows={2} placeholder="مثلاً بدون پیاز، سس جدا…" />
          </label>
        </div>

        <div className="pds-foot">
          <div className="stepper" role="group" aria-label="تعداد">
            <button type="button" aria-label="افزایش" onClick={() => setQty((q) => Math.min(99, q + 1))}><Ic n="plus" c="sm" /></button>
            <b className="tnum" aria-live="polite">{fa(qty)}</b>
            <button type="button" aria-label="کاهش" onClick={() => setQty((q) => Math.max(1, q - 1))}><Ic n="minus" c="sm" /></button>
          </div>
          <button type="button" className="btn btn-primary pds-add" disabled={!p.available || !groupsOk} onClick={submit}>
            {p.available ? <>افزودن · <span className="tnum">{tomanT(total)}</span></> : "ناموجود"}
          </button>
        </div>
      </div>
    </div>
  );
}
