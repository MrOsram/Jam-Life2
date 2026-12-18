"use client";

import PlayLink from "./play-link";
import Link from "next/link";
import { CityHeader } from "./marketplace/discovery";
import { useRouter, usePathname } from "next/navigation";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { CATS } from "@/lib/data";
import { useJam } from "@/lib/state";
import { fa } from "@/lib/format";
import { useServerRole } from "@/lib/subscriptions-api";
import { useShell } from "./shell";
import Ic from "./icons";

/* PHASE 1 desktop header: brand, quick links, address, expandable search,
   orders, cart, account. Categories live behind the menu button instead of a
   second row. The bar tightens and gains elevation once the page scrolls. */
export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const { cartCount, addrs, selectedAddr } = useJam();
  const { openAddress } = useShell();
  const role = useServerRole();
  const isAdmin = role === "admin";
  const [q, setQ] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const addr = useMemo(
    () => addrs.find((a) => a.id === selectedAddr) ?? addrs[0],
    [addrs, selectedAddr],
  );

  /* Elevate the sticky bar only after the page has moved. */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* "/" focuses search on desktop and opens the search page on touch layouts. */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      const typing =
        el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable);
      if (typing) return;
      e.preventDefault();
      if (window.matchMedia("(max-width:760px)").matches) router.push("/search");
      else (document.getElementById("city-query") || inputRef.current)?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  const submitSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const value = q.trim();
    inputRef.current?.blur();
    router.push(`/search${value ? `?q=${encodeURIComponent(value)}` : ""}`);
  };

  if(pathname === "/") return <CityHeader />;
  return (
    <>
      <header className={`app-header${scrolled ? " is-scrolled" : ""}`} id="hdr">
        <div className="app-header-in app-header-desktop">
          <details className="app-cat-menu">
            <summary className="app-cat-trigger">
              <Ic n="grid" c="sm" />
              <span>دسته‌بندی</span>
              <Ic n="chevD" c="sm" />
            </summary>
            <div className="app-cat-panel" onClick={(e) => { if ((e.target as HTMLElement).closest("a")) e.currentTarget.closest("details")?.removeAttribute("open"); }}>
              <div className="app-cat-panel-head">
                <b>چه چیزی نیاز دارید؟</b>
                <Link href="/search">همهٔ کسب‌وکارها <Ic n="arrowL" c="sm" /></Link>
              </div>
              <div className="app-cat-grid">
                {CATS.map((c) => (
                  <Link key={c.id} href={`/search?cat=${c.id}`}>
                    <Ic n={c.icon} />
                    <span>
                      <b>{c.name}</b>
                      <small>{c.sub}</small>
                    </span>
                    <Ic n="chevL" c="sm" />
                  </Link>
                ))}
              </div>
              <div className="app-cat-links">
                <Link href="/search?f=discount"><Ic n="tag" c="sm" /> پیشنهادهای امروز</Link>
                <Link href="/subscriptions">اشتراک‌ها</Link>
                <Link href="/club">باشگاه</Link>
                <PlayLink />
              </div>
            </div>
          </details>

          <Link href="/" className="app-logo" aria-label="جم لایف، صفحهٔ اصلی">
            <span className="app-logo-mark" aria-hidden="true"><Ic n="bag" c="sm" /></span>
            <span className="app-logo-copy">
              <span className="jam-wordmark life-logotype">جم <span>لایف</span></span>
              <span className="app-logo-tag">زندگی، نزدیک‌تر</span>
            </span>
          </Link>

          <nav className="app-header-links" aria-label="دسترسی سریع">
            <Link href="/search">فروشگاه‌ها</Link>
            <Link href="/subscriptions">اشتراک‌ها</Link>
            <Link href="/club">باشگاه</Link>
            <Link href="/business">کسب‌وکارها</Link>
          </nav>

          <button type="button" className="app-addr" onClick={openAddress} aria-label="انتخاب آدرس تحویل" title="انتخاب آدرس تحویل">
            <span className="app-addr-ic"><Ic n="pin" /></span>
            <span className="app-addr-copy">
              <span className="k">ارسال به</span>
              <span className="v ellipsis">{addr ? `${addr.title} · ${addr.text}` : "انتخاب آدرس"}</span>
            </span>
            <Ic n="chevD" c="sm" />
          </button>

          <form className="app-search app-header-search" role="search" onSubmit={submitSearch}>
            <Ic n="search" c="s-ic" />
            <input
              ref={inputRef}
              id="hs"
              type="search"
              autoComplete="off"
              placeholder="جست‌وجوی فروشگاه، غذا یا محصول"
              aria-label="جست‌وجو"
              name="q"
              maxLength={200}
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            {q ? (
              <button
                type="button"
                className="app-search-clear"
                aria-label="پاک کردن جست‌وجو"
                onClick={() => { setQ(""); inputRef.current?.focus(); }}
              >
                <Ic n="x" c="sm" />
              </button>
            ) : (
              <kbd className="app-search-kbd" aria-hidden="true">/</kbd>
            )}
            <button type="submit" className="app-search-go" aria-label="جست‌وجو">
              <Ic n="arrowL" c="sm" />
            </button>
          </form>

          <div className="app-header-actions">
            <div className="desktop-play"><PlayLink /></div>
            <Link href="/orders" className="app-icon-btn app-icon-orders" aria-label="سفارش‌ها" title="سفارش‌ها">
              <Ic n="list" />
            </Link>
            <Link href="/cart" className="app-icon-btn app-icon-cart" aria-label={`سبد خرید، ${fa(cartCount)} کالا`} title="سبد خرید">
              <Ic n="cart" />
              {cartCount > 0 ? <span className="app-count">{fa(cartCount)}</span> : null}
            </Link>
            <Link href="/profile" className="app-avatar" aria-label={isAdmin ? "حساب من، مدیر" : "حساب من"} title="حساب من">
              <Ic n="user" />
            </Link>
          </div>
        </div>

        <div className="app-header-in app-header-mobile">
          <Link href="/" className="app-logo" aria-label="جم لایف، صفحهٔ اصلی">
            <span className="app-logo-mark" aria-hidden="true"><Ic n="bag" c="sm" /></span>
            <span className="jam-wordmark life-logotype">جم <span>لایف</span></span>
          </Link>
          <button type="button" className="app-addr" onClick={openAddress} aria-label="انتخاب آدرس تحویل">
            <Ic n="pin" c="sm" />
            <span className="v ellipsis">{addr ? `${addr.title} · ${addr.text}` : "انتخاب آدرس"}</span>
            <Ic n="chevD" c="sm" />
          </button>
          <Link href="/cart" className="app-icon-btn app-cart-btn" aria-label={`سبد خرید، ${fa(cartCount)} کالا`} title="سبد خرید">
            <Ic n="cart" />
            {cartCount > 0 ? <span className="app-count">{fa(cartCount)}</span> : null}
          </Link>
        </div>
      </header>

      <div className="app-mobile-search">
        <Link href="/search" className="app-search-launch" aria-label="باز کردن جست‌وجو">
          <span className="app-search-launch-ic"><Ic n="search" c="sm" /></span>
          <span>جست‌وجو در جم؛ غذا، فروشگاه یا محصول</span>
          <span className="app-search-launch-go"><Ic n="arrowL" c="sm" /></span>
        </Link>
      </div>
    </>
  );
}
