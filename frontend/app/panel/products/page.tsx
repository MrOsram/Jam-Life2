"use client";
/* محصولات و قیمت — ویرایش واقعی روی API سرور (نام، قیمت، موجودی).
   دسته‌بندی‌ها و انتشار منو هم در همین بخش دیده می‌شوند. */

import PanelShell from "@/components/features/panel-page";
import { SellerMenuEditor } from "@/components/features/seller-menu";

export default function PanelProductsPage() {
  return (
    <PanelShell>
      <SellerMenuEditor />
    </PanelShell>
  );
}
