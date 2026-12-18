import { fetchPublicStores } from "@/lib/public-menu";
import { isDemoMode } from "@/lib/demo";
import LocalMap from "./local-map";
export const dynamic = "force-dynamic";
export default async function MapPage() {
  const stores = isDemoMode() ? [] : await fetchPublicStores();
  if (!stores)
    return (
      <div className="city-width compare">
        اتصال به فهرست کسب‌وکارها برقرار نشد. <a href="/map">تلاش مجدد</a>
      </div>
    );
  return (
    <LocalMap
      places={stores.flatMap((s) =>
        s.coordinates
          ? [
              {
                slug: s.menu_slug,
                name: s.name,
                coords: s.coordinates,
                category: s.category,
              },
            ]
          : [],
      )}
    />
  );
}
