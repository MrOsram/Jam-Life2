"use client";
import { useState } from "react";
import { distance, mapProvider, type Point } from "@/lib/location";
import { CATS } from "@/lib/data";
import { norm } from "@/lib/format";
import Link from "next/link";
type Place = { name: string; slug: string; coords: Point; category?: string };
export default function LocalMap({ places }: { places: Place[] }) {
  const [point, setPoint] = useState<Point>();
  const [slug, select] = useState("");
  const [q, query] = useState("");
  const [cat, change] = useState("");
  const [message, notify] = useState("");
  const visible = places
    .filter(
      (s) => (!cat || s.category === cat) && norm(s.name).includes(norm(q)),
    )
    .sort((a, b) =>
      point ? distance(point, a.coords) - distance(point, b.coords) : 0,
    );
  const selected = visible.find((p) => p.slug === slug) || visible[0];
  function locate() {
    if (!navigator.geolocation) return notify("مکان‌یابی در دسترس نیست.");
    notify("در حال یافتن موقعیت…");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setPoint([coords.latitude, coords.longitude]);
        select("");
        notify(
          "مرتب‌شده بر اساس فاصله مستقیم؛ موقعیت شما فقط در همین صفحه استفاده می‌شود.",
        );
      },
      () => notify("موقعیت دریافت نشد. دسترسی مرورگر را بررسی کنید."),
      { timeout: 10000 },
    );
  }
  return (
    <section className="city-width compare">
      <h1>نقشه کسب‌وکارهای جم</h1>
      {places.length ? (
        <>
          <input
            aria-label="نام فروشگاه"
            type="search"
            placeholder="نام فروشگاه"
            onChange={(e) => query(e.target.value)}
          />
          <div className="cp-controls">
            <select
              aria-label="دسته‌بندی"
              onChange={(e) => change(e.target.value)}
            >
              <option value="">همه دسته‌ها</option>
              {CATS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <button onClick={locate}>نزدیک‌ترین به من</button>
          </div>
          <p role="status">{message}</p>
          {selected ? (
            <>
              <iframe
                title={selected.name}
                src={mapProvider(selected.coords).embed}
                style={{
                  width: "100%",
                  height: 360,
                  borderRadius: 18,
                  marginBlock: 15,
                }}
              />
              <a
                href={mapProvider(selected.coords).route}
                target="_blank"
                rel="noreferrer"
              >
                مسیریابی تا {selected.name} در OpenStreetMap
              </a>
              {visible.map((s) => (
                <article key={s.slug}>
                  <button
                    aria-pressed={s === selected}
                    onClick={() => select(s.slug)}
                  >
                    {s.name}
                  </button>
                  {point &&
                    distance(point, s.coords).toLocaleString("fa-IR", {
                      maximumFractionDigits: 1,
                    }) + " کیلومتر"}
                  <Link href={"/m/" + encodeURIComponent(s.slug)}>
                    مشاهده منو
                  </Link>
                </article>
              ))}
            </>
          ) : (
            <p>نتیجه‌ای پیدا نشد.</p>
          )}
        </>
      ) : (
        <p>هنوز موقعیت تأییدشده‌ای برای نمایش وجود ندارد.</p>
      )}
    </section>
  );
}
