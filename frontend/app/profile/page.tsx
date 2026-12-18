"use client";

/* PHASE 1 · Profile is the home for account actions, address selection and the
   business discovery / seller panel entry points that left the bottom nav. */

import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { useServerRole } from "@/lib/subscriptions-api";
import { useJam } from "@/lib/state";
import { fa } from "@/lib/format";
import { useTheme } from "@/lib/theme";
import { useShell } from "@/components/shell";
import { useActiveOrderCount } from "@/lib/active-orders";
import Ic from "@/components/icons";

export default function ProfilePage() {
  const { ready, isAuthenticated, user, logout } = useAuth();
  const role = useServerRole();
  const { addrs, selectedAddr, profile } = useJam();
  const { theme, toggle } = useTheme();
  const { openAddress } = useShell();
  const activeOrders = useActiveOrderCount();
  const addr = addrs.find((a) => a.id === selectedAddr) ?? addrs[0];
  const identity = user?.phone || user?.email || profile.phone || profile.name;

  return (
    <div className="container app-profile">
      <div className="page-title app-profile-title">
        <h1>حساب من</h1>
        <p className="muted">سفارش‌ها، آدرس‌ها و ورود به بخش‌های جم لایف.</p>
      </div>

      <section className="app-card app-profile-account" aria-label="حساب کاربری">
        <span className="app-avatar app-avatar-lg" aria-hidden="true"><Ic n="user" /></span>
        <div className="grow">
          {!ready ? (
            <b>در حال بررسی حساب…</b>
          ) : isAuthenticated ? (
            <>
              <b>خوش آمدید</b>
              <small className="tnum">{identity}</small>
            </>
          ) : (
            <>
              <b>مهمان</b>
              <small>برای پیگیری سفارش‌ها و ثبت آدرس وارد شوید.</small>
            </>
          )}
        </div>
        {isAuthenticated ? (
          <button type="button" className="btn btn-ghost btn-sm" onClick={logout}>
            <Ic n="logout" c="sm" /> خروج
          </button>
        ) : (
          <Link href="/login?next=/profile" className="btn btn-primary btn-sm">ورود</Link>
        )}
      </section>

      <div className="app-profile-grid">
        <section className="app-card" aria-labelledby="addr-title">
          <div className="app-card-head">
            <h2 id="addr-title"><Ic n="pin" c="sm" /> آدرس تحویل</h2>
            <button type="button" className="link" onClick={openAddress}>تغییر آدرس</button>
          </div>
          {addr ? (
            <div className="app-address-current">
              <b>{addr.title}</b>
              <span className="muted">{addr.text}</span>
            </div>
          ) : (
            <p className="muted">هنوز آدرسی ثبت نشده است.</p>
          )}
        </section>

        <section className="app-card" aria-labelledby="orders-title">
          <div className="app-card-head">
            <h2 id="orders-title"><Ic n="list" c="sm" /> سفارش‌ها</h2>
            <Link href="/orders" className="link">همه</Link>
          </div>
          <p className="muted">
            {activeOrders > 0 ? `${fa(activeOrders)} سفارش فعال دارید.` : "سفارش فعالی ندارید."}
          </p>
        </section>

        <section className="app-card app-card-wide" aria-labelledby="explore-title">
          <h2 id="explore-title">دسترسی سریع</h2>
          <div className="app-link-grid">
            <Link href="/search"><span><Ic n="search" /></span><b>کسب‌وکارها</b><small>جست‌وجو در فروشگاه‌ها و منوها</small></Link>
            <Link href="/panel"><span><Ic n="dash" /></span><b>پنل فروشنده</b><small>مدیریت فروشگاه، منو و سفارش‌ها</small></Link>
            <Link href="/business"><span><Ic n="brief" /></span><b>منوی دیجیتال و QR</b><small>ساخت منو برای کسب‌وکار</small></Link>
            <Link href="/subscriptions"><span><Ic n="layers" /></span><b>اشتراک‌ها</b><small>پلن‌های منو و باشگاه</small></Link>
            <Link href="/club"><span><Ic n="spark" /></span><b>باشگاه فروشندگان</b><small>مزایا و پیشنهادهای حضوری</small></Link>
            <Link href="/play"><span><Ic n="castle" /></span><b>جم‌پلی</b><small>بازی و ماموریت‌های شهری</small></Link>
            {role === "admin" ? (
              <Link href="/admin"><span><Ic n="shield" /></span><b>پنل مدیریت</b><small>بررسی کاربران، پرداخت و اشتراک‌ها</small></Link>
            ) : null}
          </div>
        </section>

        <section className="app-card" aria-labelledby="theme-title">
          <div className="app-card-head">
            <h2 id="theme-title"><Ic n="eye" c="sm" /> نمایش</h2>
          </div>
          <button type="button" className="app-theme-toggle" onClick={toggle} aria-pressed={theme === "dark"}>
            <span className="app-theme-track" data-on={theme === "dark" ? "true" : "false"} aria-hidden="true"><i /></span>
            <span>
              <b>{theme === "dark" ? "حالت تاریک" : "حالت روشن"}</b>
              <small>تغییر نمایش با همان توکن‌های طراحی</small>
            </span>
          </button>
        </section>
      </div>
    </div>
  );
}
