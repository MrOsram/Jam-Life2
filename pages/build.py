# Stage a static variant without changing the Django/Next server deployment.
from pathlib import Path
import shutil, re, os
root = Path.cwd()
out = root/'.pages'
if out.exists(): shutil.rmtree(out)
shutil.copytree('frontend',out,ignore=shutil.ignore_patterns('node_modules','.next','out','.env*'))
(out/'node_modules').symlink_to(root/'frontend/node_modules')
os.chdir(out)
Path('next.config.mjs').write_text('export default {output:"export",basePath:"/Jam-Life2",trailingSlash:true,images:{unoptimized:true},experimental:{cpus:2}}')
shutil.rmtree('app/health')
for route in ['m','menu','order','visit','store']:
    folder=Path('app')/route
    shutil.rmtree(next(folder.iterdir()))
    (folder/'page.tsx').write_text(f'''"use client";
import Route from "@/lib/pages-route";
export default function Page() {{return <Route kind="{route}"/>}}
''')
for src in (root/'pages').glob('*.tsx'): shutil.copy(src,'lib')
Path('app/page.tsx').write_text('export {default} from "@/lib/pages-home";')
for folder in ['app','components','lib']:
    for p in Path(folder).rglob('*'):
        if p.suffix not in ['.tsx','.ts','.css']: continue
        s=p.read_text()
        s=s.replace('export const dynamic = "force-dynamic";','')
        s=re.sub(r'`/(store|visit|order|m)/\$\{(.*?)\}(\?)?',lambda m:'`/'+m[1]+'/?id=${'+m[2]+'}'+('&' if m[3] else ''),s)
        s=re.sub(r'''(["'`(])/(fonts/|media/[^" ]+\.webp|jamplay/|games/chub-shekan.html|cityplay/|reference-jam-life.html|favicon.svg|icon-192.png|manifest.json)''',r'\1/Jam-Life2/\2',s)
        # Literal demo links must use the same query routes as dynamic links.
        s=re.sub(r'href="/(store|visit|order|m)/([\w-]+)"',r'href="/\1/?id=\2"',s)
        if str(p)=='lib/data.ts':
            s=s.replace('p.image.startsWith("/media/")','p.image.startsWith("/Jam-Life2/media/") || p.image.startsWith("/media/")')
        if str(p)=='app/layout.tsx':
            s='import Gate from "@/lib/gate";\n'+s.replace('export const dynamic = "force-dynamic";','').replace('<ServiceWorkerRegistration />','<Gate>').replace('</NowProvider>','</NowProvider></Gate>')
        if p.name=="api.ts": s=s.replace("  const { body, auth", "  if (window.jamOnline === false) throw new ApiError(\"این بخش به سرور نیاز دارد\", 503);\n  const { body, auth")
        if p.name=='demo.ts': s=s[:s.index('  const flag')]+'  return typeof window === "undefined" || !window.jamOnline;\n}\n'
        if p.name=='state.tsx': s=s.replace('const STORAGE_KEY = "jam.state.v1";', 'const STORAGE_KEY = () => isDemoMode() ? "jam.state.v1" : "jam.server.v1";').replace('Item(STORAGE_KEY','Item(STORAGE_KEY()').replace('addrs: isDemoMode() ?','addrs: true ?').replace('if (!raw) return initial;', 'if (!raw) return isDemoMode() ? initial : {...initial,addrs:[]};')
        if p.name=='public-menu.ts':
            s='import { API_BASE } from "./api";\n'+s.replace('${API_INTERNAL_URL}/api/', '${API_BASE}/').replace('`/api/media-proxy/', '`${API_BASE.slice(0,-4)}/media/')
        p.write_text(s)
manifest=Path('public/manifest.json')
manifest.write_text(manifest.read_text().replace('"/', '"/Jam-Life2/'))
