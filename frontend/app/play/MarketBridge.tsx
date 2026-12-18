"use client";
import {internalPath} from "@/lib/journey";
import Link from 'next/link';
import {useEffect,useRef,useState} from 'react';
import {Gamepad2,Store,ShoppingBag,ChevronRight,ChevronLeft,Package,Search,X,Undo2} from 'lucide-react';
import {useJam} from '@/lib/state';
import {isDemoMode} from '@/lib/demo';
import {fa} from '@/lib/format';

export default function MarketBridge({onClassic}:{onClassic:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null);
  const {favs,cartCount,cartTotal}=useJam();
  const [bag,setBag]=useState(false);
  const [from,setFrom]=useState('');
  useEffect(()=>{
    const path=internalPath(new URLSearchParams(location.search).get('from'),'');
    if(path && /^\/(store|search|orders?|cart|club|profile|checkout)([/?#]|$)/.test(path))setFrom(path);
  },[]);
  return <>
    <nav className="jp-top" aria-label="جم‌پلی">
      <button className="market-open" aria-haspopup="dialog" onClick={()=>{setBag(false);dialog.current?.showModal()}}><ChevronRight size={16}/>بازار جم</button>
      <strong><Gamepad2 size={21}/>جم‌پلی</strong>
      <button className="market-bag" aria-label={`منوی بازار، سبد خرید، ${fa(cartCount)} کالا`} onClick={()=>{setBag(true);dialog.current?.showModal()}}><ShoppingBag size={20}/>{fa(cartCount)}</button>
    </nav>
    <dialog ref={dialog} aria-labelledby="market-heading" className="market-switch" onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
      <section>
        <header><strong id="market-heading">{bag?"سبد خرید":"بازار جم"}</strong><button aria-label="بستن" onClick={()=>dialog.current?.close()}><X size={20}/></button></header>
        {bag && <div className="bag-summary">{cartCount?`${fa(cartCount)} کالا · ${fa(cartTotal)} تومان`:"سبد خریدت خالی است"}</div>}
        <p>با رفتن به بازار، بازی بسته می‌شود. نبرد ناتمام ممکن است از دست برود.</p>
        {bag && <Link href={cartCount?'/cart':'/search'}><ShoppingBag/>{cartCount?'مشاهدهٔ سبد خرید':'پیدا کردن فروشگاه'}<ChevronLeft/></Link>}
        {!bag && <>
        {from && <Link href={from}><Undo2/>بازگشت به صفحهٔ قبلی<ChevronLeft/></Link>}
        <Link href="/"><Store/>خانهٔ بازار<ChevronLeft/></Link>
        <Link href="/cart"><ShoppingBag/>سبد خرید · {fa(cartCount)} کالا<ChevronLeft/></Link>
        <Link href="/orders"><Package/>پیگیری سفارش‌ها<ChevronLeft/></Link>
        {favs.length>0 && <Link href="/search?f=saved"><Store/>فروشگاه‌های محبوب من<ChevronLeft/></Link>}
        <Link href="/search"><Search/>جست‌وجوی فروشگاه‌ها<ChevronLeft/></Link>
        </>}
        <button className="stay" onClick={()=>dialog.current?.close()}>ادامهٔ بازی</button>
        {!bag && !isDemoMode() && <button className="classic" onClick={onClassic}>بازی آنلاین</button>}
      </section>
    </dialog>
  </>;
}
