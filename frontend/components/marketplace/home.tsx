"use client";

import {CityDiscovery} from "./discovery";
/* Marketplace homepage. Modules are ordered for a returning customer:
   active order → categories → promotions → reorder → store rails. */

import {leagueProgress} from "@/lib/journey";
import Link from "next/link";
import { Gamepad2, Trophy, ChevronLeft } from "lucide-react";
import { useEffect, useState, useMemo } from "react";
import { CATS, STATUS, brandMonogram, openState, productById, store, storeImage, type Store } from "@/lib/data";
import { fa, faD } from "@/lib/format";
import { useJam } from "@/lib/state";
import { useMyOrders } from "@/lib/commerce";
import { useAddToCart } from "@/components/features/add-to-cart";
import { useStoreClock } from "@/lib/use-store-open";
import Ic from "@/components/icons";
import { StoreRail } from "./store-card";

const CAT_ICON: Record<string, string> = {};
for (const c of CATS) CAT_ICON[c.id] = c.icon;

const SERVER_STATUS: Record<string, string> = {
  placed: "ثبت شد",
  accepted: "پذیرفته شد",
  preparing: "در حال آماده‌سازی",
  ready: "آمادهٔ تحویل",
  sent: "در مسیر شما",
  done: "تحویل شد",
  canceled: "لغو شد",
  rejected: "رد شد",
};

const STATUS_HELP: Record<string, string> = {
  placed: "سفارش ثبت شده و در انتظار تأیید فروشگاه است.",
  accepted: "فروشگاه سفارش را پذیرفته و به‌زودی آماده‌سازی را شروع می‌کند.",
  preparing: "سفارش در حال آماده‌سازی است.",
  ready: "سفارش آماده است؛ برای تحویل حضوری یا ارسال آماده می‌شود.",
  sent: "سفارش تحویل پیک شده و در راه است.",
};

export function HomeSkeleton() {
  return (
    <div className="container m-home" aria-busy="true" aria-label="در حال دریافت صفحهٔ اصلی">
      <div className="mcat-grid">
        {Array.from({ length: 8 }).map((_, i) => (
          <div className="mcat" key={i}>
            <div className="skeleton mcat-icon" />
            <div className="skeleton-line" style={{ width: 64 }} />
          </div>
        ))}
      </div>
      <div className="m-promos">
        <div className="skeleton-block" style={{ width: "88%", aspectRatio: "2.2" }} />
      </div>
      <StoreRail title="نزدیک تو" href="/search?sort=near" stores={[]} loading />
      <StoreRail title="پرامتیازها" href="/search?sort=rate" stores={[]} loading />
    </div>
  );
}

function ActiveOrderCard() {
  const { orders } = useJam();
  const { orders: serverOrders } = useMyOrders();
  const now = useStoreClock();

  const local = orders
    .filter((o) => ["placed", "accepted", "preparing", "ready", "sent"].includes(o.status))
    .sort((a, b) => b.placedAt - a.placedAt)[0];
  const remote = serverOrders
    .filter((o) => ["placed", "accepted", "preparing", "ready", "sent"].includes(o.status))
    .slice()
    .sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at))[0];

  if (local) {
    const s = store(local.sid);
    const st = STATUS[local.status];
    if (!s || !st) return null;
    const eta = new Date(local.placedAt + s.prep * 60000);
    const etaText = eta.getTime() > now.getTime()
      ? `حدود ${fa(Math.max(1, Math.round((eta.getTime() - now.getTime()) / 60000)))} دقیقه`
      : "به‌زودی";
    return (
      <section className="active-order-card" aria-label="سفارش فعال">
        <Link href={`/order/${local.id}`} className="active-order-main">
          <span className="active-order-mark">
            {storeImage(s) ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={storeImage(s) as string} alt="" />
            ) : (
              <span className={`brand-monogram bm-${s.id}`}>{brandMonogram(s)}</span>
            )}
          </span>
          <span className="active-order-copy">
            <span className="active-order-kicker">سفارش فعال</span>
            <b>{s.name}</b>
            <span className={`pill ${st.c}`}>
              <span className="dot" />
              {st.t}
            </span>
            <small>{STATUS_HELP[local.status] || st.t}</small>
          </span>
          <span className="active-order-eta">
            <Ic n="clock" c="sm" />
            <span>
              زمان تقریبی
              <b>{etaText}</b>
            </span>
          </span>
          <span className="btn btn-soft btn-sm active-order-link">
            پیگیری <Ic n="chevL" c="sm" />
          </span>
        </Link>
      </section>
    );
  }

  if (remote) {
    return (
      <section className="active-order-card" aria-label="سفارش فعال">
        <Link href="/orders" className="active-order-main">
          <span className="active-order-mark active-order-mark-ic">
            <Ic n="bag" />
          </span>
          <span className="active-order-copy">
            <span className="active-order-kicker">سفارش فعال</span>
            <b>{remote.business_name}</b>
            <span className="pill blue">
              <span className="dot" />
              {SERVER_STATUS[remote.status] || remote.status}
            </span>
            <small>{STATUS_HELP[remote.status] || "وضعیت سفارش شما در حال به‌روزرسانی است."}</small>
          </span>
          <span className="active-order-eta">
            <Ic n="clock" c="sm" />
            <span>
              زمان تقریبی
              <b>پس از تأیید فروشنده</b>
            </span>
          </span>
          <span className="btn btn-soft btn-sm active-order-link">
            پیگیری <Ic n="chevL" c="sm" />
          </span>
        </Link>
      </section>
    );
  }
  return null;
}

function ReorderSection() {
  const { orders, toast } = useJam();
  const add = useAddToCart();
  const now = useStoreClock();
  const past = useMemo(
    () =>
      orders
        .filter((o) => !["canceled", "rejected"].includes(o.status))
        .sort((a, b) => b.placedAt - a.placedAt),
    [orders],
  );
  const unique = past.filter((o, i) => past.findIndex((x) => x.sid === o.sid) === i).slice(0, 3);
  if (!unique.length) return null;

  return (
    <section className="m-sec">
      <div className="m-sec-head">
        <div>
          <span className="m-overline">از سفارش‌های قبلی شما</span>
          <h2 className="m-sec-title">دوباره همان را می‌خواهی؟</h2>
        </div>
        <Link href="/orders" className="m-see-all">
          سفارش‌های من <Ic n="chevL" c="sm" />
        </Link>
      </div>
      <div className="m-reorder-track">
        {unique.map((o) => {
          const s = store(o.sid);
          if (!s) return null;
          const st = openState(s, now);
          const available = o.items.filter((i) => productById(i.pid)?.product.available);
          return (
            <article className="m-reorder" key={o.id}>
              <span className="m-reorder-logo">
                {storeImage(s) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={storeImage(s) as string} alt="" loading="lazy" />
                ) : (
                  <span className={`brand-monogram bm-${s.id}`}>{brandMonogram(s)}</span>
                )}
              </span>
              <div className="grow">
                <b>{s.name}</b>
                <p>{o.items.slice(0, 2).map((i) => i.name).join("، ")}{o.items.length > 2 ? " و…" : ""}</p>
                <small>{st.open ? "هم‌اکنون باز است" : `پیش‌سفارش برای ${faD(st.opensAt || "")}`}</small>
              </div>
              <button
                type="button"
                className="btn btn-soft btn-sm"
                disabled={!available.length}
                onClick={() => {
                  const added = available.every((i) => add(s.id, i.pid, i.qty));
                  if (added) toast("به سبد اضافه شد", "ok", { label: "مشاهده سبد", href: "/cart" });
                }}
              >
                <Ic n="refresh" c="sm" />
                سفارش دوباره
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function CategoryGrid() {
  const items = [{ id: "all", name: "همه", icon: "grid" }, ...CATS.map((c) => ({ id: c.id, name: c.name, icon: c.icon }))];
  return (
    <section className="m-sec" aria-label="دسته‌بندی‌ها">
      <div className="mcat-grid">
        {items.map((c) => (
          <Link key={c.id} href={c.id === "all" ? "/search" : `/search?cat=${c.id}`} className="mcat">
            <span className="mcat-icon">
              <Ic n={c.icon || CAT_ICON[c.id] || "grid"} c="lg" />
            </span>
            <span className="mcat-label">{c.name}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function Promotions({ stores }: { stores: Store[] }) {
  const top = stores.filter((s) => s.discount > 0).sort((a, b) => b.discount - a.discount)[0];
  const slides = [
    {
      key: "discount",
      href: "/search?f=discount",
      icon: "percent",
      overline: "خوش‌قیمت‌های امروز",
      title: top ? `تا ${fa(top.discount)}٪ تخفیف در ${top.name}` : "تخفیف‌های فروشگاه‌های محلی",
      body: "قیمت و موجودی را در منوی فروشگاه بررسی کن.",
      tone: "warm",
    },
    {
      key: "club",
      href: "/club",
      icon: "store",
      overline: "باشگاه فروشندگان",
      title: "حضوری خرید کن، امتیاز بگیر",
      body: "کد خرید را نشان بده و پاداش خرید حضوری را فعال کن.",
      tone: "cool",
    },
  ];
  return (
    <section className="m-sec m-promos" aria-label="پیشنهادها">
      <div className="m-promo-track">
        {slides.slice(0, 3).map((p) => (
          <Link key={p.key} href={p.href} className="m-promo" data-tone={p.tone}>
            <span className="m-promo-ic">
              <Ic n={p.icon} c="lg" />
            </span>
            <span className="m-promo-copy">
              <small>{p.overline}</small>
              <b>{p.title}</b>
              <span>{p.body}</span>
            </span>
            <span className="m-promo-go">
              <Ic n="arrowL" c="sm" />
            </span>
          </Link>
        ))}
      </div>
      <div className="m-promo-dots" aria-hidden="true">
        <i /><i /><i />
      </div>
    </section>
  );
}

function PersonalRails({stores}:{stores:Store[]}) {
  const {favs}=useJam();
  const now=useStoreClock();
  const saved=stores.filter(store=>favs.includes(store.id));
  if(!saved.length)return null;
  const categories=new Set(saved.map(store=>store.cat));
  const similar=stores.filter(store=>!favs.includes(store.id) && categories.has(store.cat))
    .map(store=>({store,open:openState(store,now).open}))
    .sort((a,b)=>Number(b.open)-Number(a.open)||b.store.rating-a.store.rating||a.store.km-b.store.km)
    .slice(0,5).map(row=>row.store);
  return <>
    <StoreRail title="محبوب‌های من" href="/search?f=saved" stores={saved}/>
    {similar.length>0 && <StoreRail title="مشابه محبوب‌های تو" href="/search" stores={similar}/>}
  </>;
}

export function MarketplaceHome({ stores, demo }: { stores: Store[]; demo: boolean }) {
  const geo = stores.some((s) => !s.api && s.km > 0);
  const nearby = [...stores].sort((a, b) => a.km - b.km);
  const rated = [...stores].filter((s) => s.rating > 0).sort((a, b) => b.rating - a.rating);
  const discounted = stores.filter((s) => s.discount > 0 || s.products.some((p) => p.old > p.price));

  /* Production has no distance/rating/discount fields yet; show the honest
     active catalog instead of three rails with invented values. */
  const rails = geo
    ? [
        { title: "نزدیک تو", href: "/search?sort=near", stores: nearby },
        { title: "پرامتیازها", href: "/search?sort=rate", stores: rated },
        { title: "تخفیف‌ها", href: "/search?f=discount", stores: discounted },
      ]
    : [{ title: "فروشگاه‌های فعال", href: "/search", stores }];

  return (
    <>
    <CityDiscovery stores={stores} demo={demo} />
    <div className="container m-home">
      <ActiveOrderCard />

      <JamPlayBanner />
      <PersonalRails stores={stores}/>
      <Promotions stores={stores} />
      {demo ? <ReorderSection /> : null}

      {rails.map((rail, index) => (
        <div key={rail.title}>
          <StoreRail title={rail.title} href={rail.href} stores={rail.stores} prioritizeFirst={index === 0} />
        </div>
      ))}

      {!demo ? (
        <p className="m-home-note">
          فهرست از کاتالوگ فعال سرور خوانده می‌شود. فاصله، امتیاز و تخفیف فقط وقتی نمایش داده می‌شود که دادهٔ واقعی موجود باشد.
        </p>
      ) : null}
    </div></>
  );
}


function JamPlayBanner() {
  const [cups,setCups]=useState<number|null>(null);
  useEffect(()=>{
    function refresh(){
      try {
        const saved=JSON.parse(localStorage.getItem('isfahan.cityplay.v10')||'null');
        setCups(Number.isSafeInteger(saved?.trophies) && saved.trophies>=0?saved.trophies:null);
      } catch {setCups(null)}
    }
    refresh();
    window.addEventListener('storage',refresh);
    return ()=>window.removeEventListener('storage',refresh);
  },[]);
  const league=cups===null?null:leagueProgress(cups);
  return <Link className="market-game" href="/play?from=%2F">
    <img src="/jamplay/art-th.webp" alt="" width="92" height="92" loading="lazy"/>
    <div><strong><Gamepad2 size={21}/> جم‌پلی</strong>
      <span>{cups===null?'پایگاه بساز و وارد آرنا شو':<><Trophy size={16}/> {fa(cups)} کاپ · لیگ {league?.name}</>}</span>
      {league && <div className="league-meter">
        <progress value={league.percent} max={100} aria-label="پیشرفت لیگ"/>
        <small>{league.next ? `${fa(league.remaining)} کاپ تا ${league.next}` : 'بالاترین لیگ جم‌پلی'}</small>
      </div>}
    </div>
    <b>{cups===null?'شروع بازی':'ادامه بازی'}<ChevronLeft size={18}/></b>
  </Link>;
}
