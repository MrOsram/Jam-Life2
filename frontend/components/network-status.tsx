"use client";

import { useEffect, useRef, useState } from "react";

export default function NetworkStatus() {
  const [offline, setOffline] = useState(false);
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => { window.removeEventListener("online", update); window.removeEventListener("offline", update); };
  }, []);
  useEffect(() => {
    document.body.classList.toggle("ux-offline", offline);
    const element = bar.current;
    const resize = () => document.documentElement.style.setProperty("--ux-network-h", `${offline && element ? element.offsetHeight : 0}px`);
    resize();
    const observer = new ResizeObserver(resize);
    if (element) observer.observe(element);
    return () => { observer.disconnect(); document.body.classList.remove("ux-offline"); document.documentElement.style.removeProperty("--ux-network-h"); };
  }, [offline]);
  return <div id="ux-network" ref={bar} hidden={!offline} role="status" aria-live="polite"><span>اتصال اینترنت قطع است؛ برخی امکانات در دسترس نیستند.</span><button type="button" onClick={() => setOffline(!navigator.onLine)}>بررسی دوباره</button></div>;
}
