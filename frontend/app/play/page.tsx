"use client";

import cityPlayManifest from "../../public/cityplay/version.json";
import MarketBridge from "./MarketBridge";
import dynamic from "next/dynamic";
import { useState } from 'react';
import './bridge.css';
import './header-polish.css';

const cityPlayVersion = cityPlayManifest.buildId;

function LoadingGame() {
  return <p role="status" className="center">در حال بارگذاری بازی…</p>;
}

const ServerPlay = dynamic(() => import('./ServerPlay'), { loading: LoadingGame });

export default function PlayPage() {
  const [classic, setClassic] = useState(false);
  if (classic) return <ServerPlay onGuest={() => setClassic(false)} />;
  return (
    <section className="local-play">
      <MarketBridge onClassic={()=>setClassic(true)} />
      <iframe title="جم‌پلی" src={`/cityplay/index.html?v=${cityPlayVersion}`} allowFullScreen />
    </section>
  );
}
