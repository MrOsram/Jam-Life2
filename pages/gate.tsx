"use client";
import {useState,useEffect,Suspense,ReactNode} from 'react';
import {API_BASE,apiFetch,readSession} from './api';
import type {ApiPublicStore} from "./public-menu";
declare global { interface Window {jamOnline?:boolean; jamCatalog?:{rows:ApiPublicStore[];time:number}} }
export default function Gate({children}:{children:ReactNode}){
 const [ready,set]=useState(false);
 useEffect(()=>{
   let active=true,busy=false;
   async function probe(){
     if(busy)return;
     busy=true;
     let online=false;
     try{
       if(process.env.NEXT_PUBLIC_API_BASE){
         const res=await fetch(API_BASE+'/commerce/public/stores/',{cache:'no-store',signal:AbortSignal.timeout(4500)});
         const rows=res.ok ? (await res.json()).results : null;
         online=Array.isArray(rows);
         if(active && online) window.jamCatalog={rows,time:Date.now()};
       }
     }catch{}finally{busy=false}
     if(!active)return;
     if(window.jamOnline!==undefined && window.jamOnline!==online){location.reload();return}
     window.jamOnline=online;
     set(true);
     if(!online)return;
     const uid=readSession()?.user?.id;
     const raw=localStorage.getItem('jam.state.v1');
     if(!uid||!raw)return;
     const {cart,orders,favs,addrs,profile}=JSON.parse(raw);
     if(!cart&&!orders?.length&&!favs?.length&&!profile?.name&&!(addrs||[]).some((a:{id:string})=>a.id!=='a1'))return;
     const key='jam.snapshot.'+uid;
     if(sessionStorage.getItem(key)===raw)return;
     sessionStorage.setItem(key,raw);
     if(confirm('نسخه پشتیبان قبلی حساب '+uid+' با سبد، سفارش‌های نمایشی، علاقه‌مندی‌ها، نشانی‌ها و مشخصات محلی جایگزین شود؟ سفارش واقعی ثبت نمی‌شود.')){
       try{await apiFetch('/auth/local-backup/',{method:'PUT',body:{cart,orders,favs,addrs,profile}})}
       catch{sessionStorage.removeItem(key);alert('ذخیره در سرور انجام نشد.')}
     }
   }
   void probe();
   if(!process.env.NEXT_PUBLIC_API_BASE) return ()=>{active=false};
   function refreshVisible(){if(!document.hidden) void probe()}
   document.addEventListener('visibilitychange',refreshVisible);
   const timer=setInterval(refreshVisible,30000);
   window.addEventListener('online',probe);
   return ()=>{active=false;clearInterval(timer);document.removeEventListener("visibilitychange",refreshVisible);window.removeEventListener('online',probe)};
 },[]);
 return ready ? <Suspense fallback={null}>{children}</Suspense> : null;
}
