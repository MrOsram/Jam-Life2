"use client";
/* رشد و مالی — یک بخش با زیربخش‌های کمپین، تبلیغات، وفاداری، خرید حضوری،
   گزارش، تسویه، شرایط همکاری و اشتراک. همهٔ مسیرها و مجوزهای فروشنده
   دست‌نخورده باقی مانده‌اند؛ این صفحه فقط نقطهٔ ورود است. */

import Link from "next/link";
import PanelShell, { PTop, usePanelSid } from "@/components/features/panel-page";
import { useCommerce } from "@/lib/commerce";
import Ic from "@/components/icons";

type Availability = "ready" | "limited";

/* "limited" means the screen is open but its action is not real yet. The card
   says which part is limited instead of looking like a working money feature. */
const GROUPS: { title: string; items: { label: string; desc: string; href: string; icon: string; state: Availability; note?: string }[] }[] = [
  {
    title: "بازاریابی و وفاداری",
    items: [
      { label: "کمپین خرید و بازی", desc: "ساخت و فعال‌سازی کمپین تخفیف", href: "/revenue", icon: "brief", state: "ready" },
      { label: "تبلیغات اختیاری", desc: "جایگاه خانه و مأموریت", href: "/revenue", icon: "spark", state: "ready" },
      { label: "باشگاه و وفاداری", desc: "عضویت باشگاه و پیشنهاد مشتری", href: "/panel/plan", icon: "heart", state: "ready" },
      { label: "خرید حضوری و اسکن", desc: "تأیید کد خرید مشتری در فروشگاه", href: "/panel/inperson", icon: "qr", state: "ready" },
    ],
  },
  {
    title: "گزارش و مالی",
    items: [
      { label: "گزارش‌ها", desc: "بازدید، کد صادرشده و خرید تأییدشده", href: "/panel/metrics", icon: "dash", state: "ready" },
      { label: "تسویه و حساب مقصد", desc: "دفتر تسویه و وضعیت ارائه‌دهنده", href: "/panel/settlement", icon: "card", state: "limited", note: "واریز واقعی هنوز فعال نیست؛ این صفحه فقط دفتر و وضعیت را نشان می‌دهد." },
      { label: "شرایط همکاری", desc: "نسخهٔ توافق‌نامه و پذیرش‌ها", href: "/panel/agreement", icon: "list", state: "ready" },
      { label: "اشتراک‌ها", desc: "خرید، تمدید و سوابق اشتراک", href: "/panel/subscriptions", icon: "star", state: "ready" },
    ],
  },
];

function PanelGrowthInner() {
  const { sid } = usePanelSid();
  const { business } = useCommerce();
  const current = business(sid);

  return (
    <>
      <PTop
        title="رشد و مالی"
        sub="ابزارهای رشد فروشگاه و اطلاعات مالی در یک‌جا؛ همهٔ عملیات با مجوز فروشنده انجام می‌شود."
      />

      <div className="notice blue" role="note">
        <Ic n="info" c="sm" />
        <span>
          تسویهٔ واقعی و واریز بانکی هنوز فعال نیست؛ دفتر تسویه فقط وضعیت را نشان می‌دهد. اطلاعات مدیریتی پلتفرم در این بخش نمایش داده نمی‌شود.
        </span>
      </div>

      {current ? (
        <div className="pnl-growth-status">
          <div className="card pad">
            <b>باشگاه حضوری</b>
            <p className="hint">{current.club.is_active ? "اشتراک باشگاه فعال است." : "اشتراک باشگاه فعال نیست."}</p>
            <Link className="link" href="/panel/plan">مدیریت باشگاه</Link>
          </div>
          <div className="card pad">
            <b>کمیسیون فروشگاه</b>
            <p className="hint tnum">{current.config.commission_rate}٪ روی کالا؛ هزینهٔ ارسال کمیسیون ندارد.</p>
            <Link className="link" href="/panel/settlement">دیدن دفتر تسویه</Link>
          </div>
        </div>
      ) : null}

      {GROUPS.map((group) => (
        <section key={group.title} className="pnl-growth-group" aria-labelledby={`growth-${group.title}`}>
          <h2 id={`growth-${group.title}`}>{group.title}</h2>
          <div className="pnl-growth-grid">
            {group.items.map((item) => (
              <Link key={item.label} href={item.href} className="card pnl-growth-card">
                <span className="oi"><Ic n={item.icon} /></span>
                <span>
                  <b>{item.label}</b>
                  <span className="hint">{item.desc}</span>
                  {item.state === "limited" ? (
                    <span className="pill amber pnl-growth-badge">
                      <Ic n="info" c="sm" />محدود
                    </span>
                  ) : null}
                  {item.note ? <span className="hint">{item.note}</span> : null}
                </span>
                <Ic n="chevL" c="sm" />
              </Link>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}

export default function PanelGrowthPage() {
  return (
    <PanelShell>
      <PanelGrowthInner />
    </PanelShell>
  );
}
