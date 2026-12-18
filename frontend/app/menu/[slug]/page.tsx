import { redirect } from "next/navigation";

// Legacy printed QR codes use /m/. Keep one canonical menu and cache key.
export default async function MenuAlias({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ table?: string | string[] }>;
}) {
  const { slug } = await params;
  const { table } = await searchParams;
  const query =
    typeof table === "string" && /^[1-9][0-9]{0,3}$/.test(table)
      ? `?table=${table}`
      : "";
  redirect(`/m/${encodeURIComponent(slug)}${query}`);
}
