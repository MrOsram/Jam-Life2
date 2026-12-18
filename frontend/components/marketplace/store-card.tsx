"use client";

/* Canonical marketplace store card. Used by home rails, search results and
   related-store sections. The image is always store-specific: when a store has
   no cover, its brand mark is rendered instead of a borrowed photograph. */

import Link from "next/link";
import {
  availabilityLabel,
  brandMonogram,
  catById,
  deliveryFee,
  prepText,
  storeHref,
  storeImage,
  STORES,
  type Store,
} from "@/lib/data";
import { fa, tomanT } from "@/lib/format";
import { useStoreOpenState } from "@/lib/use-store-open";
import { useJam } from "@/lib/state";
import Ic from "@/components/icons";

const CAT_NAME: Record<string, string> = {
  restaurant: "رستوران و کافه",
  market: "سوپرمارکت",
  hyper: "هایپر و زنجیره‌ای",
  pastry: "شیرینی و خوراکی",
  fashion: "پوشاک",
  home: "لوازم خانگی",
  services: "خدمات محلی",
};

function distanceLabel(s: Store) {
  if (s.api) return "منوی دیجیتال";
  const km = Number(s.km || 0);
  if (!km) return null;
  return `${km.toLocaleString("fa-IR", { maximumFractionDigits: 1 })} کیلومتر`;
}

export function StoreCover({ s, compact = false, priority = false }: { s: Store; compact?: boolean; priority?: boolean }) {
  const img = storeImage(s);
  if (img) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        className="media-photo"
        src={img}
        alt=""
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        width={compact ? 320 : 640}
        height={compact ? 320 : 360}
      />
    );
  }
  return (
    <span className="ms-media-ph" aria-hidden="true">
      <span className={`brand-monogram bm-${s.id}`}>{s.chainShort || brandMonogram(s)}</span>
    </span>
  );
}

export default function MarketplaceStoreCard({
  s,
  layout = "grid",
  priority = false,
}: {
  s: Store;
  layout?: "grid" | "rail" | "compact";
  priority?: boolean;
}) {
  const { favs, toggleFav, toast } = useJam();
  const st = useStoreOpenState(s);
  const fav = favs.includes(s.id);
  const fee = deliveryFee(s);
  const prep = prepText(s);
  const distance = distanceLabel(s);
  const catName = CAT_NAME[s.cat] || catById(s.cat).name;
  const available = s.api ? "منوی فعال" : availabilityLabel(st.open);

  const badges: { icon: string; label: string }[] = [];
  if (prep) badges.push({ icon: "clock", label: prep });
  if (fee > 0) badges.push({ icon: "truck", label: tomanT(fee) });
  else if (s.delivery) badges.push({ icon: "truck", label: "ارسال رایگان" });
  if (s.pickup) badges.push({ icon: "walk", label: "تحویل حضوری" });

  return (
    <article className="ms-card" data-layout={layout}>
      <Link href={storeHref(s)} className="ms-media" aria-label={`مشاهده ${s.name}`}>
        <StoreCover s={s} compact={layout === "compact"} priority={priority} />
        {s.discount > 0 ? <span className="ms-discount">٪{fa(s.discount)}</span> : null}
        <span className="ms-avail" data-open={s.api ? "true" : String(st.open)}>
          <span className="dot" />
          {available}
        </span>
      </Link>
      <button
        type="button"
        className={`ms-fav${fav ? " on" : ""}`}
        aria-label={`${fav ? "حذف از" : "افزودن به"} علاقه‌مندی‌ها`}
        aria-pressed={fav}
        onClick={() => {
          toggleFav(s.id);
          toast(fav ? "از علاقه‌مندی‌ها حذف شد" : "به علاقه‌مندی‌ها اضافه شد");
        }}
      >
        <Ic n="heart" />
      </button>

      <Link href={storeHref(s)} className="ms-body">
        <h3 className="ms-name">{s.name}</h3>
        <div className="ms-meta">
          {s.rating > 0 ? (
            <span className="ms-rate">
              <Ic n="star" c="sm" />
              {fa(s.rating)}
              <small>({fa(s.reviews)})</small>
            </span>
          ) : null}
          <span className="ms-sep" aria-hidden="true">·</span>
          <span className="ms-cat">{catName}</span>
          {distance ? (
            <>
              <span className="ms-sep" aria-hidden="true">·</span>
              <span className="ms-km">{distance}</span>
            </>
          ) : null}
        </div>
        {badges.length ? (
          <div className="ms-badges">
            {badges.slice(0, 3).map((b) => (
              <span key={b.label}>
                <Ic n={b.icon} c="sm" />
                {b.label}
              </span>
            ))}
          </div>
        ) : null}
      </Link>
    </article>
  );
}

/* A rail of stores with a shared heading, used by the homepage. */
export function StoreRail({
  title,
  href,
  stores,
  loading = false,
  prioritizeFirst = false,
}: {
  title: string;
  href: string;
  stores: Store[];
  loading?: boolean;
  prioritizeFirst?: boolean;
}) {
  if (!loading && !stores.length) return null;
  return (
    <section className="m-sec m-rail">
      <div className="m-sec-head">
        <h2 className="m-sec-title">{title}</h2>
        <Link href={href} className="m-see-all">
          همه <Ic n="chevL" c="sm" />
        </Link>
      </div>
      <div className="m-rail-track" role="list">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div className="ms-card ms-skel" data-layout="rail" key={i} aria-hidden="true">
                <div className="skeleton ms-skel-media" />
                <div className="ms-skel-body">
                  <div className="skeleton-line" style={{ width: "70%" }} />
                  <div className="skeleton-line" style={{ width: "90%" }} />
                  <div className="skeleton-line" style={{ width: "55%" }} />
                </div>
              </div>
            ))
          : stores.map((s, i) => (
              <div role="listitem" key={s.id}>
                <MarketplaceStoreCard s={s} layout="rail" priority={prioritizeFirst && i === 0} />
              </div>
            ))}
      </div>
    </section>
  );
}

export function CompactStoreCard({ s, priority = false }: { s: Store; priority?: boolean }) {
  return <MarketplaceStoreCard s={s} layout="compact" priority={priority} />;
}

/* Home rails use the same data as the catalog; this keeps their source honest. */
export const demoStores = STORES;
export const demoNearby = [...STORES].sort((a, b) => a.km - b.km);
export const demoTopRated = [...STORES].sort((a, b) => b.rating - a.rating);
export const demoDiscounted = STORES.filter(
  (s) => s.discount > 0 || s.products.some((p) => p.old > p.price),
);
