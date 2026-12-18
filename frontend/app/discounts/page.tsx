"use client";
import {useEffect, useState} from "react";
import Link from "next/link";
import {apiFetch} from "@/lib/api";
import type {ApiPublicStore} from "@/lib/public-menu";
export default function Page(){
 const [rows,setRows]=useState<ApiPublicStore[]|null>(null); const [error,setError]=useState("");
 useEffect(()=>{let active=true;apiFetch<{results:ApiPublicStore[]}>("/commerce/public/stores/",{auth:false}).then(x=>{if(active)setRows(x.results)}).catch(()=>{if(active)setError("دریافت وضعیت فروشگاه‌ها ناموفق بود.")});return()=>{active=false}},[]);
 return <div className="container rv"><h1>وضعیت تخفیف امتیازی فروشگاه‌ها</h1><p>این فهرست وضعیت واقعی سامانه را نشان می‌دهد؛ تخفیف امتیازی هنوز راه‌اندازی نشده و فعلاً در هیچ فروشگاهی قابل استفاده نیست.</p>{error?<p role="alert">{error}</p>:rows===null?<p>در حال دریافت…</p>:rows.length===0?<p>فروشگاه فعالی یافت نشد.</p>:rows.map(r=><section className="rv-card" key={r.menu_slug}><h2>{r.name}</h2><p>{r.coin_discount?.available && r.coin_discount.cap_percent!==null ? `تخفیف امتیازی تا ${r.coin_discount.cap_percent}٪` : "تخفیف امتیازی فعال نیست"}</p><Link href={`/m/${encodeURIComponent(r.menu_slug)}`}>مشاهده فروشگاه</Link></section>)}</div>;
}
