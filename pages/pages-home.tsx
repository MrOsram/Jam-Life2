"use client";
import {useEffect,useState} from 'react';
import {MarketplaceHome,HomeSkeleton} from '@/components/marketplace/home';
import {STORES} from './data';
import {apiStoreToStore,fetchPublicStores} from './public-menu';
import {isDemoMode} from './demo';
export default function Home(){
 const [stores,set]=useState<typeof STORES|null>(null);
 useEffect(()=>{
   if(isDemoMode()) return;
   const cached=window.jamCatalog;
   if(cached && Date.now()-cached.time<30000) {
     set(cached.rows.map(apiStoreToStore));
     return;
   }
   void fetchPublicStores().then(rows=>set(rows?.map(apiStoreToStore)??[]));
 },[]);
 if(isDemoMode()) return <MarketplaceHome stores={STORES} demo/>;
 return stores?<MarketplaceHome stores={stores} demo={false}/>:<HomeSkeleton/>;
}
