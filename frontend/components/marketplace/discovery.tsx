"use client";
import Link from "next/link";
import { useState } from "react";
import {
  MapPin,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Search,
  ShoppingBag,
  UserRound,
  Heart,
  Star,
  Flame,
  Gamepad2,
  Scale,
  House,
  Store as Shop,
  BadgePercent,
  Bike,
  Clock3,
  LayoutGrid,
} from "lucide-react";
import { useJam } from "@/lib/state";
import { useShell } from "../shell";
import { storeImage, storeHref, type Store } from "@/lib/data";
import { fa } from "@/lib/format";

export function CityHeader() {
  const { cartCount, addrs, selectedAddr } = useJam();
  const { openAddress } = useShell();
  const address = addrs.find((a) => a.id === selectedAddr);
  return (
    <div className="city-top">
      <div className="city-width city-bar">
        <Link href="/" className="city-brand">
          <svg width="43" height="46" viewBox="0 0 48 50" aria-hidden>
            <path
              d="M14 17C13 -1 35 -1 34 17"
              stroke="currentColor"
              strokeWidth="4"
              fill="none"
            />
            <path
              d="M5 17Q5 12 11 12H37Q43 12 43 17L45 36Q46 45 37 45H11Q2 45 3 36Z"
              fill="currentColor"
            />
            <path
              d="M15 26Q24 39 33 26"
              stroke="white"
              strokeWidth="3.5"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
          جم لایف
        </Link>
        <button className="city-location" onClick={() => openAddress()}>
          <MapPin size={18} />
          {address ? "جم، " + address.title : "جم"}
          <ChevronDown size={15} />
        </button>
        <nav>
          <Link href="/" aria-current="page">
            <House />
            خانه
          </Link>
          <Link href="/search">
            <Shop />
            فروشگاه‌ها
          </Link>
          <Link href="/compare">
            <Scale />
            مقایسه قیمت
          </Link>
          <Link href="/search?f=discount">
            <BadgePercent />
            تخفیف‌ها
          </Link>
          <Link href="/play">
            <Gamepad2 />
            جم‌پلی
          </Link>
        </nav>
        <div className="city-actions">
          <Link href="/profile" className="city-user" aria-label="حساب کاربری">
            <UserRound size={20} />
            <span>حساب کاربری</span>
          </Link>
          <Link href="/cart" aria-label="سبد خرید" className="city-bag">
            <ShoppingBag size={22} />
            {cartCount > 0 && <b>{fa(cartCount)}</b>}
          </Link>
        </div>
      </div>
    </div>
  );
}
const cats = [
  ["رستوران", "cat=restaurant"],
  ["کافه", "q=کافه"],
  ["سوپرمارکت", "cat=market"],
  ["شیرینی و نان", "cat=pastry"],
  ["پوشاک", "cat=fashion"],
  ["لوازم خانگی", "cat=home"],
  ["خدمات", "cat=services"],
  ["هایپرمارکت", "cat=hyper"],
];
export function CityDiscovery({
  stores,
  demo,
}: {
  stores: Store[];
  demo: boolean;
}) {
  const { favs, toggleFav } = useJam();
  const [offset, setOffset] = useState(0);
  const sorted = [...stores].sort(
    (a, b) =>
      Number(!!b.featured) - Number(!!a.featured) || b.rating - a.rating,
  );
  const shown = [...sorted.slice(offset), ...sorted.slice(0, offset)].slice(
    0,
    4,
  );
  return (
    <div className="city-width city-main">
      <section className="city-hero">
        <div className="city-art" />
        <div className="city-copy">
          <h1>
            همه‌ی <em>جم</em>، یک‌جا!
          </h1>
          <p>کسب‌وکارهای شهر رو پیدا کن، قیمت‌ها رو مقایسه کن و خرید کن.</p>
          <form action="/search" role="search">
            <Search size={23} />
            <input
              id="city-query"
              aria-label="جست‌وجو"
              name="q"
              placeholder="جست‌وجوی محصول، فروشگاه یا خدمات..."
              maxLength={120}
            />
            <button>جست‌وجو</button>
          </form>
          <div className="city-trends">
            <span>پرطرفدار:</span>
            {["پیتزا", "قهوه", "سوپرمارکت", "پوشاک"].map((t) => (
              <Link key={t} href={"/search?q=" + t}>
                {t}
              </Link>
            ))}
          </div>
        </div>
      </section>
      <div className="city-line">
        <h2>
          <LayoutGrid />
          دسته‌بندی‌ها
        </h2>
        <Link href="/search">
          مشاهده همه
          <ChevronLeft />
        </Link>
      </div>
      <div className="city-cats">
        {cats.map(([name, q], i) => (
          <Link key={q} href={"/search?" + q}>
            <div
              style={{
                backgroundPosition: `${((i % 4) * 100) / 3}% ${i < 4 ? 0 : 100}%`,
              }}
            />
            {name}
          </Link>
        ))}
      </div>
      <div className="city-line">
        <h2>
          <Flame className="city-fire" />
          {demo ? "محبوب‌های جم" : "کسب‌وکارهای جم"}
          {demo && <small>داده‌های نمایشی</small>}
        </h2>
        <div>
          <Link href="/search">
            مشاهده همه
            <ChevronLeft />
          </Link>
          {stores.length > 4 && (
            <>
              <button
                aria-label="قبلی"
                onClick={() =>
                  setOffset((offset + stores.length - 1) % stores.length)
                }
              >
                <ChevronRight />
              </button>
              <button
                aria-label="بعدی"
                onClick={() => setOffset((offset + 1) % stores.length)}
              >
                <ChevronLeft />
              </button>
            </>
          )}
        </div>
      </div>
      <div className="city-shops">
        {shown.map((s) => (
          <article key={s.id}>
            <Link href={storeHref(s)}>
              <div
                className="city-photo"
                style={
                  storeImage(s)
                    ? { backgroundImage: `url("${storeImage(s)}")` }
                    : {}
                }
              >
                {!storeImage(s) && <Shop />}
                {s.discount > 0 && <b>{fa(s.discount)}٪ تخفیف</b>}
              </div>
              <div className="city-info">
                <strong>{s.name}</strong>
                {s.rating > 0 && (
                  <span>
                    <Star size={15} fill="currentColor" />
                    {s.rating.toLocaleString("fa-IR")}
                  </span>
                )}
              </div>
              <p>{s.tagline}</p>
              {s.api && (s.verified || s.featured) && (
                <p>
                  {s.verified ? "هویت تأییدشده " : ""}
                  {s.featured ? " · برگزیده جم لایف" : ""}
                </p>
              )}
              {!s.api && (
                <footer>
                  <Clock3 size={16} />
                  {fa(s.prep)} دقیقه <Bike size={18} />
                  {s.km.toLocaleString("fa-IR")} کیلومتر
                </footer>
              )}
            </Link>
            <button
              aria-label={"علاقه‌مندی " + s.name}
              aria-pressed={favs.includes(s.id)}
              onClick={() => toggleFav(s.id)}
            >
              <Heart
                size={19}
                fill={favs.includes(s.id) ? "currentColor" : "none"}
              />
            </button>
          </article>
        ))}
      </div>
      <div className="cp-controls quick-city">
        <Link href="/compare">
          <Scale size={19} />
          مقایسه قیمت
        </Link>
        {!demo && (
          <Link href="/map">
            <MapPin size={19} />
            نقشه فروشگاه‌ها
          </Link>
        )}
        <Link href="/business">
          <Shop size={19} />
          ثبت کسب‌وکار
        </Link>
      </div>
    </div>
  );
}
