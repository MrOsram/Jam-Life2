"use client";

/* افزودن به سبد با قاعدهٔ مرجع: هر سفارش فقط از یک فروشگاه */
import { useJam, type CartOption } from "@/lib/state";

export function useAddToCart() {
  const { cart, addToCart, clearCart } = useJam();
  return (sid: string, pid: string, qty = 1, opts?: CartOption[], note?: string) => {
    if (cart && cart.sid !== sid && cart.items.length > 0) {
      if (!confirm("سبد قبلی حذف شود؟")) return false;
      clearCart();
    }
    addToCart(sid, pid, qty, opts, note);
    return true;
  };
}
