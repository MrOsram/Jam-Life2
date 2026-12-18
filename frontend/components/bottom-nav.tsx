"use client";

import PlayLink from "./play-link";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { fa } from "@/lib/format";
import { useActiveOrderCount } from "@/lib/active-orders";
import Ic from "./icons";

/* The mobile bottom bar: five peer destinations, one of which carries a badge.
   Cart lives in the header, so the bar keeps search/orders/play/profile. */
export default function BottomNav() {
  const pathname = usePathname() ?? "/";
  const activeOrders = useActiveOrderCount();

  const isActive = (href: string, exact?: boolean) => {
    if (exact) return pathname === "/";
    if (href === "/orders") return pathname.startsWith("/orders") || pathname.startsWith("/order/");
    if (href === "/profile") return pathname.startsWith("/profile") || pathname.startsWith("/login");
    return pathname.startsWith(href);
  };

  const itemProps = (href: string, exact?: boolean) => ({
    className: isActive(href, exact) ? "on" : "",
    "aria-current": (isActive(href, exact) ? "page" : undefined) as "page" | undefined,
  });

  return (
    <nav className="app-bottom-nav" id="bnav" aria-label="ناوبری اصلی">
      <div className="app-bottom-nav-in">
        <Link href="/" {...itemProps("/", true)}>
          <span className="app-nav-ic"><Ic n="home" /></span>
          <span className="app-nav-label">خانه</span>
        </Link>

        <Link href="/search" {...itemProps("/search")}>
          <span className="app-nav-ic"><Ic n="search" /></span>
          <span className="app-nav-label">جست‌وجو</span>
        </Link>

        <Link href="/orders" {...itemProps("/orders")}>
          <span className="app-nav-ic">
            <Ic n="list" />
            {activeOrders > 0 ? (
              <span className="app-count app-nav-badge" aria-label={`${fa(activeOrders)} سفارش فعال`}>{fa(activeOrders)}</span>
            ) : null}
          </span>
          <span className="app-nav-label">سفارش‌ها</span>
        </Link>

        <PlayLink mobile />

        <Link href="/profile" {...itemProps("/profile")}>
          <span className="app-nav-ic"><Ic n="user" /></span>
          <span className="app-nav-label">پروفایل</span>
        </Link>
      </div>
    </nav>
  );
}
