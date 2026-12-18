"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useJam, cartSummary } from "@/lib/state";
import { fa } from "@/lib/format";

/* The single action bar of the bottom stack. The bottom navigation hides on
   checkout, and this dock is never rendered there either. */
export default function FloatingCart() {
  const { cart, ready } = useJam();
  const pathname = usePathname() ?? "/";
  const has = !!cart && cart.items.length > 0;
  const hidden =
    !ready ||
    !has ||
    pathname.startsWith("/m/") ||
    pathname.startsWith("/checkout") ||
    pathname.startsWith("/cart") ||
    pathname.startsWith("/order") ||
    pathname.startsWith("/orders") ||
    pathname.startsWith("/panel") ||
    pathname.startsWith("/admin");

  if (hidden) return <div className="cart-dock" id="fcart" hidden />;

  const s = cartSummary(cart);
  return (
    <div className="cart-dock is-visible" id="fcart">
      <Link href="/cart" className="cart-dock-link">
        <span className="cart-dock-count">{fa(s.count)}</span>
        <span className="grow">
          <b>مشاهده سبد خرید</b>
          <small>{s.store?.name}</small>
        </span>
        <span className="cart-dock-total">
          {fa(s.total)} <small>تومان</small>
        </span>
        <svg className="ic sm" viewBox="0 0 24 24" aria-hidden="true">
          <path d="m15 18-6-6 6-6" />
        </svg>
      </Link>
    </div>
  );
}
