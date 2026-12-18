import Link from "next/link";
import Ic from "@/components/icons";
import { MarketplaceHome } from "@/components/marketplace/home";
import { apiStoreToStore, fetchPublicStores } from "@/lib/public-menu";

/* Production homepage. It never falls back to demo stores: a failed backend
   request is an explicit error, an empty list an explicit empty state. */

export async function RealHomePage() {
  const rows = await fetchPublicStores();

  if (rows === null) {
    return (
      <div className="container m-home">
        <div className="card">
          <div className="empty">
            <div className="e-ic"><Ic n="alert" /></div>
            <b>دریافت فهرست فروشگاه‌ها ناموفق بود</b>
            <div style={{ fontSize: 14 }}>داده‌های نمایشی جایگزین نمی‌شوند. لطفاً بعداً دوباره تلاش کنید.</div>
          </div>
        </div>
      </div>
    );
  }

  if (!rows.length) {
    return (
      <div className="container m-home">
        <div className="card">
          <div className="empty">
            <div className="e-ic"><Ic n="store" /></div>
            <b>فروشگاه فعالی برای نمایش نیست</b>
            <div style={{ fontSize: 14 }}>پس از انتشار منو توسط کسب‌وکارها، اینجا نمایش داده می‌شود.</div>
            <div style={{ marginTop: 16 }}>
              <Link href="/search" className="btn btn-soft">جست‌وجو در کاتالوگ</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return <MarketplaceHome stores={rows.map(apiStoreToStore)} demo={false} />;
}
