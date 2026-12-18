"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Profile } from "../types";

type WalletState =
  | { kind: "loading"; userId: number }
  | { kind: "error"; userId: number }
  | { kind: "loaded"; userId: number; coins: number; gems: number };

export default function WalletStatus() {
  const { ready, user } = useAuth();
  const [state, setState] = useState<WalletState | null>(null);
  const [retry, setRetry] = useState(0);
  const userId = user?.id;

  useEffect(() => {
    if (!ready || userId === undefined) return;
    let active = true;
    setState({ kind: "loading", userId });
    apiFetch<Profile>("/games/profile/").then((profile) => {
      if (!active) return;
      if (!Number.isSafeInteger(profile.coins) || !Number.isSafeInteger(profile.gems) || profile.coins < 0 || profile.gems < 0) {
        setState({ kind: "error", userId });
        return;
      }
      setState({ kind: "loaded", userId, coins: profile.coins, gems: profile.gems });
    }).catch(() => {
      if (active) setState({ kind: "error", userId });
    });
    return () => { active = false; };
  }, [ready, userId, retry]);

  const current = state?.userId === userId ? state : null;
  return (
    <section className="chop-wallet" aria-labelledby="chop-wallet-title">
      <div className="chop-wallet-heading">
        <h2 id="chop-wallet-title">امتیازهای جم‌پلی</h2>
        <span>موجودی حساب</span>
      </div>
      {!ready ? <p role="status">در حال بررسی حساب…</p> : !user ? (
        <p>برای دیدن موجودی امتیازها <Link href="/login">وارد حساب شو</Link>.</p>
      ) : !current || current.kind === "loading" ? <p role="status">در حال دریافت موجودی…</p> : current.kind === "error" ? (
        <div className="chop-wallet-error" role="status">
          <p>دریافت موجودی ممکن نشد.</p>
          <button type="button" onClick={() => setRetry((value) => value + 1)}>تلاش دوباره</button>
        </div>
      ) : (
        <div className="chop-wallet-values" aria-live="polite">
          <span><strong>{current.coins.toLocaleString("fa-IR")}</strong> سکه</span>
          <span><strong>{current.gems.toLocaleString("fa-IR")}</strong> جم</span>
        </div>
      )}
      <p className="chop-wallet-note">امتیاز چوب‌شکن فعلاً سکه به موجودی اضافه نمی‌کند؛ رکوردها فقط روی همین دستگاه ذخیره می‌شوند.</p>
    </section>
  );
}
