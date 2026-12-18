"use client";
/* =========================================================
   جم لایف — پوستهٔ مشترک پنل فروشنده
   پنج بخش اصلی: امروز · سفارش‌ها · منو · رشد و مالی · تنظیمات
   همهٔ مسیرهای قبلی حفظ شده‌اند و به‌عنوان زیربخش همان پنج بخش
   در دسترس‌اند. یک نشانگر کوچک وضعیت داده در سربرگ پنل نمایش
   داده می‌شود (به‌جای بنرهای تکراری دمو).
   Export shape:
   - default  PanelShell({ children, mainClass? })
   - usePanelSid() → { sid, setSid }
   - PTop, EmptyBlock, PlanCard, ProductArt, BrandMark
   ========================================================= */

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { usePathname, useRouter } from "next/navigation";
import { STORES, STORE_NAMES, productPhoto, type Plan, type Product, type Store } from "@/lib/data";
import { isDemoMode } from "@/lib/demo";
import { fa } from "@/lib/format";
import { statusLabel, useCommerce } from "@/lib/commerce";
import Ic from "@/components/icons";

type SectionKey = "today" | "orders" | "menu" | "growth" | "settings";
type SubItem = { label: string; href: string; hint?: string };
type Section = { key: SectionKey; label: string; icon: string; href: string; items: SubItem[] };

const SECTIONS: Section[] = [
  { key: "today", label: "امروز", icon: "dash", href: "/panel", items: [] },
  { key: "orders", label: "سفارش‌ها", icon: "list", href: "/panel/orders", items: [] },
  {
    key: "menu",
    label: "منو",
    icon: "qr",
    href: "/panel/menu",
    items: [
      { label: "محصولات و قیمت", href: "/panel/products" },
      { label: "دسته‌بندی‌ها", href: "/panel/products#categories" },
      { label: "منوی دیجیتال و QR", href: "/panel/menu" },
    ],
  },
  {
    key: "growth",
    label: "رشد و مالی",
    icon: "trend",
    href: "/panel/growth",
    items: [
      { label: "کمپین‌ها", href: "/revenue" },
      { label: "تبلیغات", href: "/revenue" },
      { label: "باشگاه و وفاداری", href: "/panel/plan" },
      { label: "خرید حضوری و اسکن", href: "/panel/inperson" },
      { label: "گزارش‌ها", href: "/panel/metrics" },
      { label: "تسویه و حساب مقصد", href: "/panel/settlement" },
      { label: "شرایط همکاری", href: "/panel/agreement" },
      { label: "اشتراک‌ها", href: "/panel/subscriptions" },
    ],
  },
  {
    key: "settings",
    label: "تنظیمات",
    icon: "sliders",
    href: "/panel/settings",
    items: [
      { label: "اطلاعات کسب‌وکار", href: "/panel/settings" },
      { label: "ساعات کاری", href: "/panel/settings#hours" },
      { label: "تلگرام", href: "/panel/settings#telegram" },
    ],
  },
];

/* مسیرهای قدیمی به بخش اصلی خود نگاشت می‌شوند. */
function sectionOf(pathname: string): Section {
  if (pathname.startsWith("/panel/orders")) return SECTIONS[1];
  if (pathname.startsWith("/panel/menu") || pathname.startsWith("/panel/products")) return SECTIONS[2];
  if (pathname.startsWith("/panel/settings") || pathname.startsWith("/panel/telegram") || pathname.startsWith("/panel/security")) {
    return SECTIONS[4];
  }
  if (
    pathname.startsWith("/panel/growth") ||
    pathname.startsWith("/revenue") ||
    pathname.startsWith("/panel/settlement") ||
    pathname.startsWith("/panel/agreement") ||
    pathname.startsWith("/panel/metrics") ||
    pathname.startsWith("/panel/plan") ||
    pathname.startsWith("/panel/subscriptions") ||
    pathname.startsWith("/panel/inperson")
  ) {
    return SECTIONS[3];
  }
  return SECTIONS[0];
}

type PanelSid = { sid: number | null; setSid: (id: number) => void };
const PanelSidCtx = createContext<PanelSid>({ sid: null, setSid: () => {} });

export function usePanelSid(): PanelSid {
  return useContext(PanelSidCtx);
}

export default function PanelShell({ children, mainClass }: { children: React.ReactNode; mainClass?: string }) {
  const pathname = usePathname() ?? "/panel";
  const router = useRouter();
  const { ready, loading, error, loginRequired, businesses, sid, setSid, storeOf, business, refresh } = useCommerce();
  const current = business(sid);
  const clubStatus = current ? statusLabel(current.club.status, current.club.is_active, current.club.trial_used) : "—";
  const s = storeOf(sid) || STORES[0];
  const section = sectionOf(pathname);
  /* Real readiness from the server. "نامشخص" is not the same as "غیرفعال". */
  const menuStatus = current?.readiness
    ? current.readiness.active_menu
      ? "فعال"
      : "غیرفعال"
    : "نامشخص";
  const [pendingRequests, setPendingRequests] = useState(0);

  useEffect(() => {
    document.body.classList.add("g10-panel");
    return () => document.body.classList.remove("g10-panel");
  }, []);

  useEffect(() => {
    if (!sid) { setPendingRequests(0); return; }
    let active = true;
    const poll = async () => {
      try {
        const data = await apiFetch<{ results: unknown[] }>(`/commerce/businesses/${sid}/table-requests/`);
        if (active) setPendingRequests(data.results.length);
      } catch {
        if (active) setPendingRequests(0);
      }
    };
    void poll();
    const timer = setInterval(poll, 15000);
    return () => { active = false; clearInterval(timer); };
  }, [sid]);

  const ctx = useMemo<PanelSid>(() => ({ sid, setSid }), [sid, setSid]);

  if (loginRequired) {
    return (
      <div className="container rv" style={{ maxWidth: 620 }}>
        <section className="rv-card">
          <h1>برای مدیریت فروشگاه وارد شوید</h1>
          <p>پنل فروشنده، باشگاه، درآمد و تسویه فقط با حساب صاحب فروشگاه در دسترس است.</p>
          <Link className="btn btn-primary" href="/login">ورود / ثبت‌نام</Link>
        </section>
      </div>
    );
  }

  if (loading && !businesses.length) {
    return (
      <div className="container rv">
        <p className="rv-empty">در حال دریافت فروشگاه‌های شما…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container rv">
        <section className="rv-card">
          <h1>دریافت اطلاعات ناموفق بود</h1>
          <p className="c7-error" role="alert">{error}</p>
          <button type="button" className="btn btn-primary" onClick={() => refresh()}>تلاش دوباره</button>
        </section>
      </div>
    );
  }

  if (ready && businesses.length === 0) {
    return (
      <div className="container rv">
        <section className="rv-card">
          <h1>هنوز فروشگاهی به این حساب وصل نیست</h1>
          <p>برای مدیریت باشگاه، درآمد و تسویه، ابتدا یک کسب‌وکار برای این حساب ایجاد کنید.</p>
          <Link className="btn btn-ghost" href="/">بازگشت به بازار جم</Link>
        </section>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="panel">
        <aside className="card p-side" aria-label="منوی پنل">
          <div className="p-store">
            <span className={`lg tone tone-${s.tone}`}>
              <BrandMark s={s} />
            </span>
            <div className="grow">
              <label className="sr" htmlFor="p-sw">انتخاب فروشگاه</label>
              <select id="p-sw" value={sid ?? ""} onChange={(e) => setSid(Number(e.target.value))}>
                {businesses.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
              </select>
              <div className="faint" style={{ fontSize: 14 }}>{current?.slug || "پنل فروشنده"}</div>
            </div>
          </div>

          <label className="ui-panel-picker">
            <span>بخش پنل</span>
            <select
              id="ui-panel-nav"
              aria-label="انتخاب بخش پنل"
              value={section.href}
              onChange={(e) => router.push(e.target.value)}
            >
              {SECTIONS.map((item) => <option key={item.key} value={item.href}>{item.label}</option>)}
            </select>
          </label>

          <nav className="p-nav" aria-label="بخش‌های پنل فروشنده">
            <section className="g10-sidebar-group">
              <h3>بخش‌های اصلی</h3>
              {SECTIONS.map((item) => {
                const on = item.key === section.key;
                return (
                  <Link key={item.key} href={item.href} className={on ? "on" : ""} aria-current={on ? "page" : undefined}>
                    <Ic n={item.icon} />
                    {item.label}
                  </Link>
                );
              })}
            </section>
            {section.items.length ? (
              <section className="g10-sidebar-group">
                <h3>{section.label}</h3>
                {section.items.map((item) => {
                  const on = !item.href.includes("#") && (pathname === item.href || (item.href !== "/panel" && pathname.startsWith(item.href)));
                  return (
                    <Link key={`${item.label}-${item.href}`} href={item.href} className={on ? "on" : ""} aria-current={on ? "page" : undefined}>
                      <Ic n="chevL" />
                      {item.label}
                    </Link>
                  );
                })}
              </section>
            ) : null}
          </nav>

          <div className="sub-card">
            <b>اشتراک‌های این فروشگاه</b>
            <Link className="m9-side-status" href="/panel/menu">
              <span>منوی دیجیتال</span>
              <strong>{menuStatus}</strong>
            </Link>
            <Link className="m9-side-status" href="/panel/plan">
              <span>باشگاه حضوری</span>
              <strong>{clubStatus}</strong>
            </Link>
            <Link href="/panel/plan" className="link">مدیریت همه اشتراک‌ها</Link>
          </div>
        </aside>

        <PanelSidCtx.Provider value={ctx}>
          <div className={`p-main rv g10-main${mainClass ? ` ${mainClass}` : ""}`}>
            <div className="ui-panel-context">
              <span>
                <Ic n="brief" c="sm" />
                پنل {s.name}
              </span>
              <span className="p-header-status">
                <span className={`phase3-demo-dot${isDemoMode() ? " demo" : ""}`} aria-hidden="true" />
                {isDemoMode() ? "نسخهٔ نمایشی" : "دادهٔ سرور"}
              </span>
              <Link href={`/m/${current?.slug || ""}`}>
                دیدن منوی عمومی <Ic n="chevL" c="sm" />
              </Link>
            </div>

            {/* زیربخش‌های بخش فعال در موبایل */}
            <nav className="p-subnav" aria-label={`زیربخش‌های ${section.label}`}>
              {[SECTIONS.find((item) => item.href === section.href)!, ...section.items].filter(Boolean).map((item) => (
                <Link
                  key={`sub-${item.label}-${item.href}`}
                  href={item.href}
                  className={pathname === item.href ? "on" : ""}
                  aria-current={pathname === item.href ? "page" : undefined}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div aria-live="polite">
              {pendingRequests > 0 ? (
                <Link className="notice blue" href="/panel/inperson">
                  {pendingRequests.toLocaleString("fa-IR")} درخواست خرید حضوری در انتظار بررسی
                </Link>
              ) : null}
            </div>
            {children}
          </div>
        </PanelSidCtx.Provider>
      </div>

      <nav id="g10-seller-nav" aria-label="ناوبری فروشنده">
        {SECTIONS.map((item) => {
          const on = item.key === section.key;
          return (
            <Link key={item.key} href={item.href} aria-current={on ? "page" : undefined} className={on ? "on" : ""}>
              <Ic n={item.icon} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

export function PTop({ title, sub, actions }: { title: React.ReactNode; sub?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className="p-top">
      <div>
        <h1 tabIndex={-1}>{title}</h1>
        {sub ? <p className="p-sub">{sub}</p> : null}
      </div>
      {actions ? <div className="row" style={{ flexWrap: "wrap" }}>{actions}</div> : null}
    </div>
  );
}

export function EmptyBlock({ icon, title, desc, children }: { icon: string; title: string; desc?: string; children?: React.ReactNode }) {
  return (
    <div className="empty">
      <span className="e-ic"><Ic n={icon} /></span>
      <b>{title}</b>
      {desc ? <p>{desc}</p> : null}
      {children}
    </div>
  );
}

export function BrandMark({ s }: { s: Store }) {
  return <span className={`brand-monogram bm-${s.id}`}>{STORE_NAMES[s.id] || s.name.split(" ")[0]}</span>;
}

export function ProductArt({ p, sid }: { p: Product; sid?: string }) {
  const photo = productPhoto(p, sid);
  if (photo) return <img className="media-photo" src={photo} alt="" loading="lazy" />;
  const n = p.name || "";
  const icon = /نوش|دوغ|ماست|آب/.test(n) ? "coffee" : "pkg";
  return <span className="product-symbol"><Ic n={icon} /></span>;
}

export function PlanCard({ p, cur, onSelect }: { p: Plan; cur?: string; onSelect: (id: string) => void }) {
  const isCur = cur === p.id;
  return (
    <div className={`card plan${p.pop ? " pop" : ""}`}>
      {p.pop ? <span className="ribbon">پیشنهاد ما</span> : null}
      <div>
        <h3>{p.name}</h3>
        <div className="muted" style={{ fontSize: 14 }}>{p.desc}</div>
      </div>
      <div className="pp tnum">{fa(p.price / 1000)} <small>هزار تومان / ماه</small></div>
      <ul>
        {p.feats.map(([f, on]) => (
          <li key={f} className={on ? "" : "off"}>
            <Ic n={on ? "check" : "x"} />
            {f}
          </li>
        ))}
      </ul>
      <div style={{ marginTop: "auto" }}>
        {isCur ? (
          <button className="btn btn-ghost btn-block" disabled>اشتراک فعلی شما</button>
        ) : (
          <button className={`btn ${p.pop ? "btn-primary" : "btn-soft"} btn-block`} onClick={() => onSelect(p.id)}>
            {cur ? "تغییر به این پلن" : `انتخاب ${p.name}`}
          </button>
        )}
      </div>
    </div>
  );
}
