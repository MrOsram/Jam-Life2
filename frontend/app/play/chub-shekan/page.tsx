import type { Metadata } from "next";
import Link from "next/link";
import "./style.css";
import WalletStatus from "./wallet-status";
import GameFrame from "./game-frame";

export const metadata: Metadata = { title: "چوب‌شکن | جم‌پلی", description: "بازی چوب‌شکن جم‌پلی" };

export default function ChopGamePage() {
  return (
    <div className="chop-page" dir="rtl">
      <header className="chop-top">
        <div><span>جم‌پلی / بازی سرعتی</span><h1>چوب‌شکن</h1></div>
        <Link href="/play" className="chop-back">بازگشت به جم‌پلی</Link>
      </header>
      <p className="chop-intro">سمت چپ یا راست را لمس کن؛ با صفحه‌کلید از کلیدهای جهت‌دار یا A و D استفاده کن.</p>
      <GameFrame />
      <WalletStatus />
    </div>
  );
}
