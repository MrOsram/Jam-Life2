import { Suspense } from "react";
import { MarketplaceHome, HomeSkeleton } from "@/components/marketplace/home";
import { RealHomePage } from "@/components/features/real-catalog";
import { isDemoMode } from "@/lib/demo";
import { STORES } from "@/lib/data";

/* The production catalog is fetched from Django at request time. */
export const dynamic = "force-dynamic";

export default function Page() {
  if (isDemoMode()) return <MarketplaceHome stores={STORES} demo />;
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <RealHomePage />
    </Suspense>
  );
}
