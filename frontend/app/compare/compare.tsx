"use client";
import { useState } from "react";
import Link from "next/link";
import { norm, tomanT, enD } from "@/lib/format";
import type { Offer } from "@/lib/public-menu";
export default function Compare({
  offers,
  demo,
}: {
  offers: (Offer & { shop: string; href: string })[];
  demo: boolean;
}) {
  const [query, setQuery] = useState("");
  const [sku, select] = useState("");
  const [max, limit] = useState("");
  const [stock, toggle] = useState(true);
  const [reverse, flip] = useState(false);
  const products = Array.from(
    new Map(
      offers
        .filter((o) => norm(o.label).includes(norm(query)))
        .map((o) => [o.key, o.label]),
    ),
  );
  const active = products.find(([k]) => k === sku) || products[0];
  const prices = offers
    .filter(
      (o) =>
        o.key === active?.[0] &&
        (!stock || o.available) &&
        (!max || o.price <= Number(max)),
    )
    .sort((a, b) => (reverse ? -1 : 1) * (a.price - b.price));
  return (
    <section className="compare city-width">
      <h1>مقایسه قیمت</h1>
      <p>
        {demo
          ? "محصولات و قیمت‌ها نمایشی‌اند."
          : "قیمت منو به تومان، بدون هزینه ارسال. تاریخ بررسی قیمت را پیش از خرید ببینید."}
      </p>
      <input
        type="search"
        placeholder="نام، برند یا مدل محصول"
        aria-label="جست‌وجوی محصول"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          select("");
        }}
      />
      <div className="cp-products">
        {products.map(([id, name]) => (
          <button
            key={id}
            aria-pressed={active?.[0] === id}
            onClick={() => select(id)}
          >
            {name}
          </button>
        ))}
      </div>
      {active ? (
        <>
          <h2>{active[1]}</h2>
          <div className="cp-controls">
            <select
              aria-label="مرتب‌سازی"
              onChange={(e) => flip(e.target.value === "desc")}
            >
              <option value="asc">ارزان‌ترین</option>
              <option value="desc">گران‌ترین</option>
            </select>
            <input
              inputMode="numeric"
              value={max}
              placeholder="حداکثر قیمت (تومان)"
              aria-label="حداکثر قیمت"
              onChange={(e) =>
                limit(enD(e.target.value).replace(/\D/g, "").slice(0, 12))
              }
            />
            <label>
              <input
                type="checkbox"
                checked={stock}
                onChange={() => toggle(!stock)}
              />{" "}
              فقط موجود
            </label>
          </div>
          {prices.map((o, i) => (
            <article key={o.href + i}>
              <div>
                <b>{o.shop}</b>
                <p>
                  {o.checked
                    ? "آخرین تأیید: " +
                      new Date(o.checked).toLocaleDateString("fa-IR")
                    : "قیمت تأییدنشده"}
                </p>
              </div>
              <strong>{o.available ? tomanT(o.price) : "ناموجود"}</strong>
              <Link href={o.href}>مشاهده فروشگاه</Link>
            </article>
          ))}
          {!prices.length && <p>فروشگاهی با این شرایط پیدا نشد.</p>}
        </>
      ) : (
        <p>محصول استانداردی برای مقایسه پیدا نشد.</p>
      )}
    </section>
  );
}
