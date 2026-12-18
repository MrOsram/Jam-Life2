import { notFound } from "next/navigation";
import { MarketplaceStorePage } from "@/components/marketplace/store-page";
import { store } from "@/lib/data";
import { isDemoMode } from "@/lib/demo";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function StoreDetailsPage({ params }: PageProps) {
  const { id } = await params;
  if (!isDemoMode()) notFound();
  const s = store(id);
  if (!s) notFound();
  return <MarketplaceStorePage storeId={s.id} />;
}
