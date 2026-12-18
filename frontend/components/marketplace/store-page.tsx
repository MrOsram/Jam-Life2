"use client";

/* Marketplace store page: cover hero, overlapping identity card, sticky
   scroll-spy category tabs, product rows and the product detail sheet. */

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CATS,
  brandMonogram,
  deliveryEta,
  deliveryFee,
  discPct,
  hoursText,
  prepText,
  productPhoto,
  store as findStore,
  storeImage,
  type Product,
  type Store,
} from "@/lib/data";
import { fa, norm, tomanT } from "@/lib/format";
import { useStoreOpenState } from "@/lib/use-store-open";
import { useJam } from "@/lib/state";
import Ic from "@/components/icons";
import { QtyCtl } from "@/components/features/store-card";
import { CartBox } from "@/components/features/cart-box";
import { ProductSheet } from "./product-sheet";

function Hero({ s }: { s: Store }) {
  const img = storeImage(s);
  return (
    <div className="ms-hero">
      {img ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={img} alt="" fetchPriority="high" />
      ) : (
        <span className={`ms-hero-ph tone tone-${s.tone}`} aria-hidden="true">
          <span className={`brand-monogram bm-${s.id}`}>{s.chainShort || brandMonogram(s)}</span>
        </span>
      )}
      <div className="ms-hero-shade" />
    </div>
  );
}

function ItemRow({ s, p, onOpen }: { s: Store; p: Product; onOpen: (p: Product) => void }) {
  const photo = productPhoto(p, s.id);
  const pct = discPct(p);
  return (
    <article className={`ms-item${p.available ? "" : " na"}`}>
      <button type="button" className="ms-item-open" onClick={() => onOpen(p)} aria-label={`جزئیات ${p.name}`}>
        <span className="ms-item-copy">
          <span className="ms-item-name">{p.name}</span>
          {p.desc ? <span className="ms-item-desc">{p.desc}</span> : null}
          <span className="ms-item-price">
            {pct > 0 ? <s>{fa(p.old)}</s> : null}
            <b className="tnum">{fa(p.price)} <small>تومان</small></b>
            {pct > 0 ? <em>٪{fa(pct)}</em> : null}
          </span>
        </span>
        <span className={`ms-item-media tone tone-${s.tone}`}>
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="media-photo" src={photo} alt="" loading="lazy" />
          ) : (
            <span className="product-symbol"><Ic n="pkg" /></span>
          )}
          {p.pop ? <span className="ms-item-choice">پیشنهاد جم</span> : null}
          {!p.available ? <span className="ms-item-na">ناموجود</span> : null}
        </span>
      </button>
      <div className="ms-item-ctl" onClick={(e) => e.stopPropagation()}>
        <QtyCtl product={p} s={s} />
      </div>
    </article>
  );
}

function StoreScreen({ s }: { s: Store }) {
  const router = useRouter();
  const params = useSearchParams();
  const { favs, toggleFav, toast } = useJam();
  const st = useStoreOpenState(s);
  const [q, setQ] = useState("");
  const [active, setActive] = useState("sec-pop");
  const [sheet, setSheet] = useState<Product | null>(null);
  const lock = useRef(0);
  const tabRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});
  const openedParam = useRef(false);

  const sections = useMemo(() => {
    const out: { id: string; title: string; items: Product[] }[] = [];
    const pop = s.products.filter((p) => p.pop);
    if (pop.length) out.push({ id: "sec-pop", title: "محبوب‌ها", items: pop });
    for (const [i, title] of s.sections.entries()) {
      const items = s.products.filter((p) => p.sec === title);
      if (items.length) out.push({ id: `sec-${i}`, title, items });
    }
    return out;
  }, [s]);

  const filtering = norm(q).length > 0;
  const match = (p: Product) => norm(`${p.name} ${p.desc} ${p.sec}`).includes(norm(q));

  useEffect(() => {
    if (openedParam.current) return;
    const pid = params.get("p");
    if (!pid) return;
    const p = s.products.find((x) => x.id === pid);
    if (p) {
      openedParam.current = true;
      setSheet(p);
    }
  }, [params, s]);

  useEffect(() => {
    if (filtering || !sections.length) return;
    const root = document.documentElement;
    const header = Number.parseFloat(getComputedStyle(root).getPropertyValue("--header-h")) || 56;
    const visible = new Map<string, boolean>();
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) visible.set(e.target.id, e.isIntersecting);
        if (Date.now() < lock.current) return;
        const first = sections.find((sec) => visible.get(sec.id));
        if (first) setActive(first.id);
      },
      { rootMargin: `-${header + 64}px 0px -55% 0px`, threshold: [0, 0.01, 0.5] },
    );
    for (const sec of sections) {
      const el = sectionRefs.current[sec.id];
      if (el) obs.observe(el);
    }
    return () => obs.disconnect();
  }, [s, sections, filtering]);

  useEffect(() => {
    const el = tabRefs.current[active];
    if (el) el.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }, [active]);

  const fav = favs.includes(s.id);
  const catName = CATS.find((c) => c.id === s.cat)?.name || "فروشگاه";
  const fee = deliveryFee(s);

  const go = (id: string) => {
    setActive(id);
    lock.current = Date.now() + 700;
    sectionRefs.current[id]?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const share = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (navigator.share) await navigator.share({ title: s.name, url });
      else {
        await navigator.clipboard.writeText(url);
        toast("نشانی فروشگاه کپی شد");
      }
    } catch {
      // User cancelled the share sheet; no error toast needed.
    }
  };

  const visibleSections = sections
    .map((sec) => ({ ...sec, items: filtering ? sec.items.filter(match) : sec.items }))
    .filter((sec) => sec.items.length);

  return (
    <div className="ms-store">
      <div className="ms-hero-wrap">
        <Hero s={s} />
        <div className="ms-hero-actions">
          <button type="button" className="ms-hero-btn" aria-label="بازگشت" onClick={() => router.back()}>
            <Ic n="chevR" />
          </button>
          <span className="grow" />
          <button type="button" className="ms-hero-btn" aria-label="اشتراک‌گذاری" onClick={share}>
            <Ic n="share" />
          </button>
          <button
            type="button"
            className={`ms-hero-btn${fav ? " on" : ""}`}
            aria-label="ذخیره فروشگاه"
            aria-pressed={fav}
            onClick={() => {
              toggleFav(s.id);
              toast(fav ? "از علاقه‌مندی‌ها حذف شد" : "به علاقه‌مندی‌ها اضافه شد");
            }}
          >
            <Ic n="heart" />
          </button>
        </div>
      </div>

      <div className="container ms-store-main">
        <section className="ms-info">
          <span className="ms-info-logo">
            <span className={`brand-monogram bm-${s.id}`}>{s.chainShort || brandMonogram(s)}</span>
          </span>
          <div className="ms-info-copy">
            <span className={`ms-state${st.open ? "" : " closed"}`}>
              <span className="dot" />
              {st.open ? "سفارش می‌پذیرد" : "پیش‌سفارش برای زمان بازگشایی"}
            </span>
            <h1>{s.name}</h1>
            <span className="ms-info-tag">{s.tagline}</span>
            <div className="ms-info-meta">
              <span className="ms-rate"><Ic n="star" c="sm" /> <b>{fa(s.rating)}</b> <small>({fa(s.reviews)} نظر)</small></span>
              <span><Ic n="pin" c="sm" /> {catName}</span>
              <span><Ic n="clock" c="sm" /> {st.open ? `آماده در ${prepText(s)}` : `بازگشایی ${hoursText(s)}`}</span>
            </div>
          </div>
          <div className="ms-info-side">
            <span>{hoursText(s)}</span>
            <span>حداقل سفارش {s.minOrder ? tomanT(s.minOrder) : "ندارد"}</span>
          </div>
        </section>

        <div className="ms-quickstrip">
          <span><Ic n="truck" c="sm" /> {s.delivery ? `${deliveryEta(s)} · ${tomanT(fee)}` : "ارسال ندارد"}</span>
          <span><Ic n="walk" c="sm" /> {s.pickup ? "تحویل حضوری رایگان" : "تحویل حضوری ندارد"}</span>
          <span><Ic n="pin" c="sm" /> {fa(s.km)} کیلومتر</span>
          {s.discount > 0 ? <span className="ms-quick-off"><Ic n="percent" c="sm" /> تا {fa(s.discount)}٪ تخفیف</span> : null}
        </div>

        {!st.open ? (
          <div className="notice amber">
            <Ic n="info" />
            <span>این فروشگاه الان بسته است. سفارش برای ساعت بازگشایی ثبت می‌شود.</span>
          </div>
        ) : null}

        <div className="ms-store-layout">
          <div className="ms-menu">
            <label className="ms-menu-search">
              <Ic n="search" />
              <span className="sr">جست‌وجو در منو</span>
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="جست‌وجو در منو" maxLength={200} />
            </label>

            {!filtering ? (
              <nav className="ms-tabs" aria-label="بخش‌های منو">
                {sections.map((sec) => (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    ref={(el) => { tabRefs.current[sec.id] = el; }}
                    className={`ms-tab${active === sec.id ? " on" : ""}`}
                    aria-current={active === sec.id ? "true" : undefined}
                    onClick={(e) => { e.preventDefault(); go(sec.id); }}
                  >
                    {sec.title}
                  </a>
                ))}
              </nav>
            ) : null}

            {visibleSections.length ? (
              visibleSections.map((sec) => (
                <section
                  key={sec.id}
                  id={sec.id}
                  ref={(el) => { sectionRefs.current[sec.id] = el; }}
                  className="ms-sec ms-menu-sec"
                >
                  <div className="ms-sec-head">
                    <h2 className="ms-sec-title">{sec.title}</h2>
                    <span className="muted">{fa(sec.items.length)} محصول</span>
                  </div>
                  <div className="ms-items">
                    {sec.items.map((p) => <ItemRow key={p.id} s={s} p={p} onOpen={setSheet} />)}
                  </div>
                </section>
              ))
            ) : (
              <div className="empty ms-menu-empty">
                <div className="e-ic"><Ic n="search" /></div>
                <b>این طعم را پیدا نکردیم</b>
                <div>نام دیگری را امتحان کنید.</div>
              </div>
            )}
          </div>

          <aside className="ms-side" aria-label="سبد خرید">
            <CartBox s={s} />
          </aside>
        </div>
      </div>

      {sheet ? <ProductSheet s={s} p={sheet} onClose={() => setSheet(null)} /> : null}
    </div>
  );
}

export function MarketplaceStorePage({ storeId }: { storeId: string }) {
  const s = findStore(storeId);
  if (!s) return null;
  return (
    <Suspense fallback={<div className="container" style={{ minHeight: "50vh" }} />}>
      <StoreScreen s={s} />
    </Suspense>
  );
}
