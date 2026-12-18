"use client";

import Link from "next/link";
import { useServerRole } from "@/lib/subscriptions-api";
import Ic from "./icons";

/* Site footer: one brand column, three link columns, and a bottom strip.
   Links are grouped by audience so the whole site is reachable by keyboard
   and crawlers from every page. */
const GROUPS: { title: string; icon: string; links: { href: string; label: string; icon?: string }[] }[] = [
  {
    title: "خرید از جم",
    icon: "store",
    links: [
      { href: "/search", label: "همهٔ کسب‌وکارها", icon: "grid" },
      { href: "/search?cat=restaurant", label: "غذا و نوشیدنی", icon: "utensils" },
      { href: "/search?cat=market", label: "سوپرمارکت", icon: "bag" },
      { href: "/search?f=discount", label: "تخفیف‌های امروز", icon: "tag" },
      { href: "/search?f=open&sort=near", label: "باز و نزدیک", icon: "pin" },
    ],
  },
  {
    title: "سفارش‌های من",
    icon: "receipt",
    links: [
      { href: "/orders", label: "پیگیری سفارش", icon: "truck" },
      { href: "/cart", label: "سبد خرید", icon: "cart" },
      { href: "/profile", label: "حساب و آدرس‌ها", icon: "user" },
      { href: "/subscriptions", label: "اشتراک‌ها", icon: "card" },
      { href: "/club", label: "باشگاه مشتریان", icon: "spark" },
    ],
  },
  {
    title: "کسب‌وکارها",
    icon: "brief",
    links: [
      { href: "/business", label: "منوی دیجیتال و QR", icon: "qr" },
      { href: "/business#plans", label: "تعرفهٔ اشتراک", icon: "percent" },
      { href: "/panel", label: "پنل فروشنده", icon: "dash" },
      { href: "/panel/settings", label: "مدیریت فروشگاه", icon: "sliders" },
      { href: "/revenue", label: "گزارش درآمد", icon: "trend" },
    ],
  },
];

export default function Footer() {
  const role = useServerRole();
  const isAdmin = role === "admin";

  return (
    <footer className="ftr" id="ftr">
      <div className="container">
        <div className="ftr-grid">
          <div className="ftr-brand">
            <Link href="/" className="ftr-logo" aria-label="جم لایف، صفحهٔ اصلی">
              <span className="app-logo-mark" aria-hidden="true"><Ic n="bag" c="sm" /></span>
              <span className="ftr-logo-copy">
                <span className="jam-wordmark life-logotype">جم <span>لایف</span></span>
                <small>زندگی، نزدیک‌تر</small>
              </span>
            </Link>

            <p className="ftr-about">
              بازار آنلاین کسب‌وکارهای شهر جم؛ فروشگاه‌ها و محصولات را پیدا کنید، قیمت‌ها را ببینید و
              سفارش دهید — تحویل حضوری یا ارسال به محل.
            </p>

            <div className="ftr-contact">
              <span className="ftr-contact-row"><Ic n="pin" c="sm" /> جم، استان بوشهر</span>
              <a className="ftr-contact-row tnum" href="tel:+987737620000" dir="ltr">
                <Ic n="phone" c="sm" /> ۰۷۷-۳۷۶۲۰۰۰۰
              </a>
              <span className="ftr-contact-row"><Ic n="clock" c="sm" /> پشتیبانی هر روز، ۹ تا ۲۱</span>
            </div>

            <div className="ftr-cta">
              <Link href="/business" className="btn btn-primary btn-sm">
                <Ic n="store" c="sm" /> فروشگاه خود را اضافه کنید
              </Link>
            </div>
          </div>

          {GROUPS.map((g) => (
            <nav key={g.title} className="ftr-col" aria-label={g.title}>
              <h4>
                <Ic n={g.icon} c="sm" /> {g.title}
              </h4>
              <ul>
                {g.links.map((l) => (
                  <li key={l.href + l.label}>
                    <Link href={l.href}>
                      <Ic n={l.icon ?? "chevL"} c="sm" />
                      <span>{l.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="ftr-bottom">
          <span>© ۱۴۰۵ جم لایف — نسخهٔ آزمایشی</span>
          <span className="ftr-made">ساخته‌شده برای کسب‌وکارهای شهر جم</span>
          <nav className="ftr-bottom-links" aria-label="دسترسی‌های تکمیلی">
            <Link href="/business">کسب‌وکارها</Link>
            <Link href="/panel">پنل فروشنده</Link>
            {isAdmin ? <Link href="/admin">مدیریت سامانه</Link> : null}
            <Link href="/visit/demo-store">منوی نمونه</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
