"use client";

/* JamPlay is code-split. If a chunk fails to load (weak network, stale deploy)
   the route must show an explanation and a retry, not a blank screen. */

import Link from "next/link";

export default function PlayError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="container rv" style={{ maxWidth: 560, paddingBlock: 48 }}>
      <section className="rv-card" role="alert">
        <h1>جم‌پلی بارگذاری نشد</h1>
        <p>بخش بازی دریافت نشد؛ احتمالاً اتصال قطع شده یا نسخهٔ سایت تازه شده است. بازار جم لایف همچنان کار می‌کند.</p>
        <div className="row" style={{ gap: 8, flexWrap: "wrap", marginTop: 12 }}>
          <button type="button" className="btn btn-primary" onClick={() => reset()}>
            تلاش دوباره
          </button>
          <Link className="btn btn-ghost" href="/">
            بازگشت به بازار
          </Link>
        </div>
      </section>
    </div>
  );
}
