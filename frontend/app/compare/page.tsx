import { STORES, storeHref } from "@/lib/data";
import { isDemoMode } from "@/lib/demo";
import { fetchPublicStores } from "@/lib/public-menu";
import Compare from "./compare";
export const dynamic = "force-dynamic";
export default async function ComparePage() {
  const demo = isDemoMode();
  const rows = demo ? [] : await fetchPublicStores();
  if (!rows)
    return (
      <div className="compare city-width">
        فهرست قیمت‌ها دریافت نشد. <a href="/compare">تلاش دوباره</a>
      </div>
    );
  const offers = demo
    ? STORES.filter((s) => s.retail).flatMap((s) =>
        s.products.map((p) => ({
          key: p.id.replace(/^rh\d+p/, "sample-"),
          label: `${p.name} · ${p.unit}`,
          price: p.price,
          available: p.available,
          checked: null,
          shop: s.name,
          href: storeHref(s),
        })),
      )
    : rows.flatMap((s) =>
        (s.offers || []).map((o) => ({
          ...o,
          shop: s.name,
          href: "/m/" + encodeURIComponent(s.menu_slug),
        })),
      );
  return <Compare offers={offers} demo={demo} />;
}
