"use client";

/* Marketplace search. Local demo data and the public store API share one
   filtering pipeline; the only network request is the production catalog, and
   stale responses are ignored. */

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {useJam} from "@/lib/state";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CATS,
  STORES,
  deliveryFee,
  discPct,
  openState,
  storeHref,
  type Product,
  type Store,
} from "@/lib/data";
import { fa, norm, tomanT } from "@/lib/format";
import { isDemoMode } from "@/lib/demo";
import { apiFetch } from "@/lib/api";
import { apiStoreToStore, type ApiPublicStore } from "@/lib/public-menu";
import { useStoreClock } from "@/lib/use-store-open";
import Ic from "@/components/icons";
import { CompactStoreCard } from "./store-card";

type SortKey = "best" | "rate" | "near" | "fee";
type Filters = { saved:boolean; open: boolean; discount: boolean; free: boolean; cat: string };

const SORTS: { key: SortKey; label: string }[] = [
  { key: "best", label: "پیشنهاد جم" },
  { key: "rate", label: "بیشترین امتیاز" },
  { key: "near", label: "نزدیک‌ترین" },
  { key: "fee", label: "کمترین هزینه ارسال" },
];

const EMPTY_FILTERS: Filters = { saved:false, open: false, discount: false, free: false, cat: "all" };

function Highlight({ text, query }: { text: string; query: string }) {
  const tokens = query.trim().split(/\s+/).filter((t) => t.length > 1).slice(0, 4);
  if (!tokens.length) return <>{text}</>;
  const escaped = tokens.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const parts = text.split(new RegExp(`(${escaped.join("|")})`, "gi"));
  return (
    <>
      {parts.map((p, i) =>
        tokens.some((t) => t.toLowerCase() === p.toLowerCase()) ? (
          <mark key={i}>{p}</mark>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}

function activeFilterCount(f: Filters) {
  return Number(f.saved) + Number(f.open) + Number(f.discount) + Number(f.free) + Number(f.cat !== "all");
}

function SearchSkeleton() {
  return (
    <div className="container mk-search">
      <div className="skeleton-block" style={{ height: 48, marginBottom: 16 }} />
      <div className="skeleton-block" style={{ height: 52, marginBottom: 20 }} />
      {Array.from({ length: 5 }).map((_, i) => (
        <div className="skeleton-block" style={{ height: 96, marginBottom: 12 }} key={i} />
      ))}
    </div>
  );
}

const RECENT_KEY = "jam.recent-searches.v1";

function readRecent(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string").slice(0, 6) : [];
  } catch {
    return [];
  }
}

function ProductHit({p,s,term}:{p:Product;s:Store;term:string}) {
  const href=storeHref(s);
  return <Link href={`${href}${href.includes("?")?"&":"?"}p=${encodeURIComponent(p.id)}`} className="m-suggest-row product-hit">
    <span className="m-suggest-ic"><Ic n="pkg" c="sm"/></span>
    <span className="grow"><Highlight text={p.name} query={term}/><small>{s.name} · {p.sec}</small></span>
    <b>{p.available ? tomanT(p.price) : "ناموجود"}</b>
    <Ic n="chevL" c="sm"/>
  </Link>;
}

function SearchScreen() {
  const {favs}=useJam();
  const params = useSearchParams();
  const now = useStoreClock();
  const demo = isDemoMode();
  const initialQ = (params.get("q") || "").slice(0,120);
  const initialF = (params.get("f") || "").split(",").filter(Boolean);
  const initialCat = CATS.find(c=>c.id===params.get("cat"))?.id || "all";
  const initialSort = (params.get("sort") as SortKey) || "best";

  const [term, setTerm] = useState(initialQ);
  const [debounced, setDebounced] = useState(norm(initialQ));
  const [recent,setRecent] = useState<string[]>([]);
  const box = useRef<HTMLDivElement>(null);
  const saveRecent = useCallback((list:string[]) => {
    setRecent(list);
    try {
      if(list.length) localStorage.setItem(RECENT_KEY,JSON.stringify(list));
      else localStorage.removeItem(RECENT_KEY);
    } catch { /* History is optional. */ }
  }, []);
  const remember = useCallback((value:string) => {
    const q=value.trim().slice(0,120);
    if(q) saveRecent([q,...readRecent().filter(item=>norm(item)!==norm(q))].slice(0,6));
  }, [saveRecent]);
  useEffect(()=>{
    if(initialQ) remember(initialQ); else setRecent(readRecent());
    const outside=(e:PointerEvent)=>{if(!box.current?.contains(e.target as Node))setSuggestOpen(false)};
    document.addEventListener('pointerdown',outside);
    return ()=>document.removeEventListener('pointerdown',outside);
  },[initialQ,remember]);
  const [filters, setFilters] = useState<Filters>({
    saved: initialF.includes("saved"),
    open: initialF.includes("open"),
    discount: initialF.includes("discount"),
    free: initialF.includes("free"),
    cat: initialCat,
  });
  const [sort, setSort] = useState<SortKey>(SORTS.some((s) => s.key === initialSort) ? initialSort : "best");
  const [sheet, setSheet] = useState(false);
  const [suggestOpen, setSuggestOpen] = useState(!initialQ);
  const [rows, setRows] = useState<ApiPublicStore[] | null>(demo ? [] : null);
  const [error, setError] = useState("");
  const [attempt,retry] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    const el=dialog.current;
    if (!sheet || !el) return;
    const previous=document.body.style.overflow;
    document.body.style.overflow="hidden";
    el.showModal();
    return ()=>{el.close();document.body.style.overflow=previous};
  },[sheet]);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(norm(term)), 200);
    return () => clearTimeout(t);
  }, [term]);

  useEffect(() => {
    if (demo) return;
    const controller = new AbortController();
    apiFetch<{ results: ApiPublicStore[] }>("/commerce/public/stores/", { auth: false, signal:controller.signal })
      .then((res) => {
        if (!Array.isArray(res.results)) throw new Error("اطلاعات فروشگاه‌ها کامل نیست.");
        if (!controller.signal.aborted) setRows(res.results);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setRows([]);
        setError(err instanceof Error ? err.message : "دریافت کاتالوگ ناموفق بود.");
      });
    return ()=>controller.abort();
  }, [demo,attempt]);

  const stores: Store[] = useMemo(
    () => (demo ? STORES : (rows || []).map(apiStoreToStore)),
    [demo, rows],
  );

  // Normalization and catalog scans belong to the data, not each keystroke.
  const index = useMemo(() => stores.map(store => {
    const category = CATS.find(c => c.id === store.cat);
    const products = store.products.map(p => ({p, text: norm(`${p.name} ${p.desc} ${p.sec}`)}));
    return {
      store, products, name: norm(store.name),
      summary: norm(`${store.name} ${store.tagline} ${store.sections.join(" ")}`),
      text: norm([category?.name, category?.sub, store.name, store.tagline, store.desc,
        ...store.sections, ...store.products.map(p => `${p.name} ${p.desc || ""}`)].join(" ")),
      discounted: store.discount > 0 || store.products.some(p => discPct(p) > 0),
      fee: deliveryFee(store),
    };
  }), [stores]);
  const byStore = useMemo(() => new Map(index.map(row => [row.store, row])), [index]);
  const open = useMemo(() => new Set(stores.filter(s => openState(s, now).open)), [stores, now]);
  const filtered = useMemo(() => {
    const words = debounced.split(" ").filter(Boolean);
    const list = index.filter(({store, text, discounted, fee}) =>
      (!filters.saved || favs.includes(store.id)) &&
      (filters.cat === "all" || store.cat === filters.cat) &&
      (!filters.open || open.has(store)) && (!filters.discount || discounted) &&
      (!filters.free || (store.delivery && fee === 0)) && words.every(word => text.includes(word))
    ).map(row => row.store);
    const sorters: Record<SortKey, (a: Store, b: Store) => number> = {
      best: (a, b) => Number(byStore.get(b)!.name.startsWith(debounced)) - Number(byStore.get(a)!.name.startsWith(debounced)) ||
        Number(open.has(b)) - Number(open.has(a)) || b.rating - a.rating || a.km - b.km,
      rate: (a, b) => b.rating - a.rating,
      near: (a, b) => a.km - b.km,
      fee: (a, b) => byStore.get(a)!.fee - byStore.get(b)!.fee,
    };
    return list.sort(sorters[sort]);
  }, [index, byStore, filters, debounced, sort, open, favs]);

  const suggestions = useMemo(() => {
    if (!debounced) return { stores: [], products: [], cats: [] };
    const words=debounced.split(" ");
    const catRows = CATS.filter((c) => norm(c.name).includes(debounced) || norm(c.sub).includes(debounced));
    const productRows: { p: Product; s: Store }[] = [];
    if (demo) {
      for (const s of filtered) {
        for (const {p, text} of byStore.get(s)!.products) {
          if (words.every(word=>text.includes(word))) productRows.push({ p, s });

        }

      }
    }
    return {
      stores: filtered.filter((s) => byStore.get(s)!.summary.includes(debounced)).slice(0, 4),
      products: productRows.sort((a,b)=>Number(b.p.available)-Number(a.p.available)),
      cats: catRows.slice(0, 4),
    };
  }, [debounced, filtered, demo, byStore]);

  const filterCount = activeFilterCount(filters);
  const clear = () => {
    setFilters(EMPTY_FILTERS);
    setSort("best");
    setTerm("");
    setDebounced("");
  };
  const showSuggest = suggestOpen && debounced.length > 0;

  const title = term.trim()
    ? `نتایج «${term.trim()}»`
    : filters.cat !== "all"
      ? CATS.find((c) => c.id === filters.cat)?.name || "نتایج"
      : filters.discount
        ? "تخفیف‌های محلی"
        : "همه کسب‌وکارها";

  return (
    <div className="container mk-search">
      <div className="m-search-head">
        <span className="m-overline">بازار جم</span>
        <h1>{title}</h1>
        <p>از کباب و قهوه تا خرید روزانه، چی لازم داری؟</p>
      </div>

      <div ref={box} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget)) setSuggestOpen(false)}} className={`m-search-wrap${showSuggest ? " is-open" : ""}`}>
        <div className="m-search-box">
          <Ic n="search" />
          <input
            type="search"
            value={term}
            onChange={(e) => { setTerm(e.target.value); setSuggestOpen(true); }}
            enterKeyHint="search"
            onFocus={()=>setSuggestOpen(true)}
            onKeyDown={(e) => {
              if(e.nativeEvent.isComposing)return;
              if(e.key==='Enter'||e.key==='Escape'){
                if(e.key==='Enter'){remember(term);setDebounced(norm(term))}
                e.preventDefault(); setSuggestOpen(false); e.currentTarget.blur();
              }
            }}
            placeholder="جست‌وجو در فروشگاه‌ها و محصولات"
            aria-label="جست‌وجو"
            maxLength={120}
            autoComplete="off"
          />
                      {term ? (
              <button type="button" className="m-search-clear" aria-label="پاک‌کردن جست‌وجو" onClick={() => { setTerm(""); setDebounced(""); setSuggestOpen(false); }}>
              <Ic n="x" c="sm" />
            </button>
          ) : null}
        </div>

        {showSuggest ? (
          <div className="m-suggest" onClick={()=>remember(term)} role="region" aria-label="پیشنهادها">
            {suggestions.stores.length ? (
              <div className="m-suggest-group">
                <h3>فروشگاه‌ها</h3>
                {suggestions.stores.map((s) => (
                  <Link key={s.id} href={storeHref(s)} className="m-suggest-row">
                    <span className="m-suggest-ic"><Ic n="store" c="sm" /></span>
                    <span className="grow"><Highlight text={s.name} query={term} /><small>{s.tagline}</small></span>
                    <Ic n="chevL" c="sm" />
                  </Link>
                ))}
              </div>
            ) : null}
            {suggestions.products.length ? (
              <div className="m-suggest-group">
                <h3>محصولات</h3>
                {suggestions.products.slice(0,5).map(({p,s}) => (
                  <ProductHit key={`${s.id}-${p.id}`} p={p} s={s} term={term}/>
                ))}
              </div>
            ) : null}
            {suggestions.cats.length ? (
              <div className="m-suggest-group">
                <h3>دسته‌بندی‌ها</h3>
                <div className="m-suggest-cats">
                  {suggestions.cats.map((c) => (
                    <button key={c.id} type="button" className="chip" onClick={() => { setFilters((f) => ({ ...f, cat: c.id })); setTerm(""); setDebounced(""); setSuggestOpen(false); }}>
                      <Highlight text={c.name} query={term} />
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
            {!suggestions.stores.length && !suggestions.products.length && !suggestions.cats.length ? (
              <p className="m-suggest-none">پیشنهادی برای این عبارت پیدا نشد.</p>
            ) : null}
            <button type="button" className="m-suggest-all" onClick={() => setSuggestOpen(false)}>
              نمایش همهٔ نتایج <Ic n="chevL" c="sm" />
            </button>
          </div>
        ) : null}
      </div>

      {!term.trim() && <section className="discover" aria-label="کشف فروشگاه‌ها">
        {recent.length>0 && <div className="recent-row">
          <strong>جست‌وجوهای اخیر</strong>
          <button type="button" onClick={()=>saveRecent([])}>پاک کردن همه</button>
          <div>{recent.map(q=><span className="recent-item" key={q}>
            <button type="button" onClick={()=>{setTerm(q);setDebounced(norm(q));remember(q);setSuggestOpen(false)}}><Ic n="clock" c="sm"/><span>{q}</span></button>
            <button type="button" aria-label={`حذف ${q} از تاریخچه`} onClick={()=>saveRecent(recent.filter(item=>item!==q))}><Ic n="x" c="sm"/></button>
          </span>)}</div>
        </div>}
        <div className="discover-grid">
          {[{id:'all',name:'همه',icon:'grid'},...CATS].map(c=><button key={c.id} type="button" aria-pressed={filters.cat===c.id} onClick={()=>setFilters(f=>({...f,cat:c.id}))}>
            <span><Ic n={c.icon}/></span>{c.name}
          </button>)}
        </div>
      </section>}
      {filterCount>0 && <div className="chosen-filters" aria-label="فیلترهای فعال">
        {Object.entries({cat:CATS.find(c=>c.id===filters.cat)?.name, saved:"محبوب‌های من",open:"باز است",discount:"تخفیف‌دار",free:"ارسال رایگان"}).map(([key,label])=>{
          const field=key as keyof Filters;
          if(!label || filters[field]===EMPTY_FILTERS[field])return null;
          return <button type="button" key={key} aria-label={`حذف فیلتر ${label}`} onClick={()=>setFilters(f=>({...f,[field]:EMPTY_FILTERS[field]}))}>
            {label}<Ic n="x" c="sm"/>
          </button>;
        })}
        {filterCount>1 && <button type="button" onClick={()=>setFilters(EMPTY_FILTERS)}>حذف همه</button>}
      </div>}
      <div className="m-filterbar" aria-label="مرتب‌سازی و فیلترها">
        <label className="m-sort">
          <Ic n="sliders" c="sm" />
          <span className="sr">مرتب‌سازی</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} aria-label="مرتب‌سازی نتایج">
            {SORTS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
          </select>
        </label>
        <button type="button" className="m-filter-btn" aria-expanded={sheet} onClick={() => setSheet(true)}>
          <Ic n="sliders" c="sm" />
          فیلتر
          {filterCount ? <b>{fa(filterCount)}</b> : null}
        </button>
        <div className="m-quick-filters">
          <button type="button" className={`chip${filters.saved ? " on" : ""}`} aria-pressed={filters.saved} onClick={()=>setFilters(f=>({...f,saved:!f.saved}))}>
            <Ic n="heart" c="sm"/> محبوب‌های من
          </button>
          <button type="button" className={`chip${filters.open ? " on" : ""}`} aria-pressed={filters.open} onClick={() => setFilters((f) => ({ ...f, open: !f.open }))}>
            <Ic n="clock" c="sm" /> باز است
          </button>
          <button type="button" className={`chip${filters.discount ? " on" : ""}`} aria-pressed={filters.discount} onClick={() => setFilters((f) => ({ ...f, discount: !f.discount }))}>
            <Ic n="percent" c="sm" /> تخفیف‌دار
          </button>
          <button type="button" className={`chip${filters.free ? " on" : ""}`} aria-pressed={filters.free} onClick={() => setFilters((f) => ({ ...f, free: !f.free }))}>
            <Ic n="truck" c="sm" /> ارسال رایگان
          </button>
        </div>
      </div>

      {error ? (
        <div className="card m-empty"><div className="empty"><div className="e-ic"><Ic n="alert" /></div><b>دریافت کاتالوگ ناموفق بود</b><div role="alert">{error}</div>
          <button type="button" className="btn btn-primary" onClick={()=>{setRows(null);setError("");retry(n=>n+1)}}>تلاش دوباره</button>
        </div></div>
      ) : rows === null ? (
        <div aria-busy="true">{Array.from({ length: 5 }).map((_, i) => <div className="skeleton-block" style={{ height: 96, marginBottom: 12 }} key={i} />)}</div>
      ) : filtered.length ? (
        <div className="m-results" aria-live="polite">
          {!showSuggest && suggestions.products.length>0 && <section className="product-matches" key={debounced}>
            <h2>محصولات مرتبط · {fa(suggestions.products.length)}</h2>
            {suggestions.products.slice(0,3).map(({s,p})=><ProductHit key={`${s.id}-${p.id}`} p={p} s={s} term={term}/>)}
            {suggestions.products.length>3 && <details>
              <summary><span>نمایش {fa(suggestions.products.length-3)} محصول دیگر</span><span>نمایش کمتر</span></summary>
              {suggestions.products.slice(3).map(({s,p})=><ProductHit key={`${s.id}-${p.id}`} p={p} s={s} term={term}/>)}
            </details>}
          </section>}
          <div className="m-results-count"><b>{fa(filtered.length)}</b> فروشگاه</div>
          {filtered.map((s, index) => <CompactStoreCard key={s.id} s={s} priority={index === 0} />)}
        </div>
      ) : (
        <div className="card m-empty">
          <div className="empty">
            <div className="e-ic"><Ic n="search" /></div>
            <b>{filters.saved && !favs.length ? "با لمس قلب روی فروشگاه، آن را اینجا نگه دار" : term.trim() ? `هیچ نتیجه‌ای برای «${term.trim()}» نیست` : "با این فیلترها نتیجه‌ای نیست"}</b>
            <div>
              {filterCount>0
                ? "فیلترها را کم کنید؛ شاید فروشگاه مرتبط در حال حاضر باز یا دارای ارسال رایگان نباشد."
                : "عبارت کوتاه‌تر یا نام دسته‌بندی را امتحان کنید."}
            </div>
            <div className="m-empty-actions">
              {filterCount>0 && term.trim() && <button type="button" className="btn btn-soft" onClick={()=>setFilters(EMPTY_FILTERS)}>جست‌وجو بدون فیلتر</button>}
              <button type="button" className="btn btn-primary" onClick={clear}>نمایش همهٔ فروشگاه‌ها</button>
            </div>
          </div>
        </div>
      )}

      {sheet ? (
        <dialog ref={dialog} className="sheet-layer search-dialog" onCancel={()=>setSheet(false)} aria-labelledby="m-filter-title">
          <button type="button" tabIndex={-1} className="sheet-backdrop" aria-label="بستن فیلترها" onClick={() => setSheet(false)} />
          <div className="sheet m-filter-sheet">
            <div className="sheet-head">
              <h2 id="m-filter-title">فیلترها</h2>
              <button type="button" className="app-icon-btn" aria-label="بستن" onClick={() => setSheet(false)}><Ic n="x" /></button>
            </div>
            <div className="sheet-body">
              <div className="m-filter-group">
                <h3>دسته‌بندی</h3>
                <div className="m-filter-cats">
                  <button type="button" className={`chip${filters.cat === "all" ? " on" : ""}`} onClick={() => setFilters((f) => ({ ...f, cat: "all" }))}>همه</button>
                  {CATS.map((c) => (
                    <button key={c.id} type="button" className={`chip${filters.cat === c.id ? " on" : ""}`} onClick={() => setFilters((f) => ({ ...f, cat: c.id }))}>{c.name}</button>
                  ))}
                </div>
              </div>
              <div className="m-filter-group">
                <h3>ویژگی‌ها</h3>
                {[
                  { key: "saved" as const, label: "محبوب‌های من", icon: "heart" },
                  { key: "open" as const, label: "همین حالا باز است", icon: "clock" },
                  { key: "discount" as const, label: "تخفیف‌دار", icon: "percent" },
                  { key: "free" as const, label: "ارسال رایگان", icon: "truck" },
                ].map((row) => (
                  <button key={row.key} type="button" className="m-filter-row" aria-pressed={filters[row.key]} onClick={() => setFilters((f) => ({ ...f, [row.key]: !f[row.key] }))}>
                    <span className={`m-check${filters[row.key] ? " on" : ""}`}>{filters[row.key] ? <Ic n="check" c="sm" /> : null}</span>
                    <Ic n={row.icon} c="sm" />
                    {row.label}
                  </button>
                ))}
              </div>
              <div className="m-filter-group">
                <h3>مرتب‌سازی</h3>
                {SORTS.map((s) => (
                  <button key={s.key} type="button" className="m-filter-row" aria-pressed={sort === s.key} onClick={() => setSort(s.key)}>
                    <span className={`m-radio${sort === s.key ? " on" : ""}`} />
                    {s.label}
                  </button>
                ))}
              </div>
              <div className="m-filter-foot">

                <div>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setFilters(EMPTY_FILTERS); }}>پاک کردن</button>
                  <button type="button" className="btn btn-primary" onClick={() => setSheet(false)}>نمایش {fa(filtered.length)} فروشگاه</button>
                </div>
              </div>
            </div>
          </div>
        </dialog>
      ) : null}
    </div>
  );
}

function SearchRoute(){
  const params=useSearchParams();
  return <SearchScreen key={params.toString()}/>;
}

export function MarketplaceSearchPage() {
  return (
    <Suspense fallback={<SearchSkeleton />}>
      <SearchRoute />
    </Suspense>
  );
}
