"use client";
import Link from 'next/link';
import {usePathname,useRouter} from 'next/navigation';
import {Gamepad2} from 'lucide-react';

export default function PlayLink({mobile=false}:{mobile?:boolean}){
  const path=usePathname();
  const router=useRouter();
  const on=!!path&&path.startsWith('/play');
  return <Link href="/play" className={mobile?`play-nav-entry${on?' on':''}`:''} aria-current={on?'page':undefined} onClick={e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!path||on)return;
    e.preventDefault();
    const from=path+window.location.search+window.location.hash;
    router.push('/play?from='+encodeURIComponent(from));
  }}>
    {mobile ? <><span className="app-nav-ic"><Gamepad2 size={22}/></span><span className="app-nav-label">جم‌پلی</span></> : <><Gamepad2 size={18}/> جم‌پلی</>}
  </Link>;
}
