"use client";
import { useCallback, useEffect, useState } from "react";
import AdminShell from "@/components/features/admin-shell";
import { apiFetch } from "@/lib/api";
type Row = {id: number; name: string; business_type: string; exempt: boolean};
function Inner() {
  const [rows, setRows] = useState<Row[]>([]); const [q, setQ] = useState(""); const [error, setError] = useState(""); const [busy, setBusy] = useState<number | null>(null);
  const load = useCallback(async (query: string) => { try { const data = await apiFetch<{results: Row[]}>(`/admin/discount-businesses/?q=${encodeURIComponent(query)}`); setRows(data.results); setError(""); } catch { setError("دریافت فروشگاه‌ها ناموفق بود."); } }, []);
  useEffect(() => { void load(""); }, [load]);
  const save = async (row: Row) => { setBusy(row.id); setError(""); try { await apiFetch(`/admin/discount-businesses/${row.id}/`, {method:"PATCH", body:{business_type:row.business_type, exempt:row.exempt}}); await load(q); } catch { setError("ذخیره ناموفق بود؛ دسترسی و اتصال را بررسی کن."); } finally { setBusy(null); } };
  return <><h1>قواعد تخفیف فروشگاه‌ها</h1><p>کافه و رستوران از تخفیف امتیازی معاف‌اند. نوع نامشخص تا تعیین دسته، واجد شرایط نیست. این تنظیمات فعلاً تخفیفی فعال نمی‌کنند.</p><form onSubmit={(e)=>{e.preventDefault(); void load(q);}}><label>جست‌وجوی فروشگاه <input value={q} onChange={e=>setQ(e.target.value)} /></label><button className="btn btn-ghost">جست‌وجو</button></form>{error ? <p role="alert">{error}</p> : null}{rows.map(row=><section className="rv-card" key={row.id}><h2>{row.name}</h2><label className="rv-field">نوع کسب‌وکار<select value={row.business_type} onChange={e=>setRows(xs=>xs.map(x=>x.id===row.id?{...x,business_type:e.target.value}:x))}><option value="unknown">نامشخص</option><option value="store">فروشگاه</option><option value="cafe">کافه</option><option value="restaurant">رستوران</option></select></label><label style={{display:"flex",alignItems:"center",gap:10,marginBlock:16}}><input style={{width:20,height:20,minHeight:20,flex:"0 0 20px"}} type="checkbox" checked={row.exempt} onChange={e=>setRows(xs=>xs.map(x=>x.id===row.id?{...x,exempt:e.target.checked}:x))}/> معافیت دستی از تخفیف امتیازی</label><div><button className="btn btn-primary" disabled={busy!==null} onClick={()=>save(row)}>ثبت تغییر</button></div></section>)}</>;
}
export default function Page(){return <AdminShell><Inner /></AdminShell>}
