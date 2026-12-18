"use client";
import {useSearchParams} from 'next/navigation';
import {useState,useEffect} from 'react';
import {DigitalMenuPage} from '@/components/features/digital-menu-page';
import {OrderTrackingPage} from '@/components/features/order-tracking-page';
import {ServerOrderTracking} from '@/components/features/server-orders';
import {MarketplaceStorePage} from '@/components/marketplace/store-page';
import Visit from '@/components/features/visit-page';
import {store,Store} from './data';
import {isDemoMode} from './demo';
import {fetchPublicMenu,apiMenuToStore} from './public-menu';
export default function Route({kind}:{kind:string}){
 const id=useSearchParams().get('id')||'';
 const [remote,set]=useState<Store|null>();
 const demo=isDemoMode();
 useEffect(()=>{
   let current=true;
   if(!demo && (kind==='m'||kind==='menu')) void fetchPublicMenu(id).then(menu=>{if(current)set(menu?apiMenuToStore(menu):null)});
   return ()=>{current=false};
 },[demo,id,kind]);
 if(kind==='visit')return <Visit storeId={id}/>;
 if(kind==='order')return demo?<OrderTrackingPage orderId={id}/>:<ServerOrderTracking orderId={id}/>;
 const s=demo?store(id):remote;
 if(!s)return <p>{!demo && remote===undefined?'در حال دریافت…':'فروشگاه پیدا نشد'}</p>;
 return kind==='store'?<MarketplaceStorePage storeId={s.id}/>:<DigitalMenuPage key={id} storeId={s.id} initialStore={s}/>;
}
