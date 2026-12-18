"""Adapt the pinned game source before bundling. Keep legacy storage keys for existing players."""
from pathlib import Path
import re

p = Path('src/app/main.js')
s = p.read_text()
def section(start, end, replacement):
    global s
    i = s.index(start)
    s = s[:i] + replacement + s[s.index(end, i):]

section(' <div class="pf-stats">', ' <section class="card settings">', ''' <div class="pf-stats">
 <div><b>${fa(S.trophies)}</b><small>کاپ</small></div>
 <div><b>${fa(st.arena.wins)}</b><small>برد آرنا</small></div>
 <div><b>${fa(st.siege.wins)}</b><small>برد محاصره</small></div>
 <div><b>${fa(S.chop?.best||0)}</b><small>رکورد چوب‌شکن</small></div></div></section>
 ''')
section(' <section class="card">${sectionH(\'نشان‌ها\'', 'const toggle=', ''' <button class="btn blue" data-tab="battle">بازگشت به بازی</button></div>`;}
''')
section('function editProfile(){','function postForm(','''function editProfile(){
 modal({title:'نام بازیکن',body:`<label class="field">نام نمایشی<input id="pfName" maxlength="20" value="${esc(S.name)}"></label>`,
 actions:[{t:'ذخیره',cls:'gold',fn:()=>{S.name=$('#pfName').value.trim().slice(0,20);closeModal();save();renderHUD();rerender()}}]});
}
''')
s=s.replace("${toggle('big'", "${toggle('gameAlerts','ثبت پیام‌ها در اعلان‌های جم‌پلی',icon('bell'))}${toggle('big'")
s=s.replace('load();S.onboarded=true;', 'load();S.gameAlerts??=true;S.onboarded=true;')
s=s.replace('if(!opts.quiet&&S&&S.onboarded', 'if(!opts.quiet&&S&&S.gameAlerts!==false&&S.onboarded')
s=s.replace("title:'اعلان‌ها'", "title:'اعلان‌های جم‌پلی'").replace("body:notifBody(list)",'''body:`<button class="btn ghost sm" data-tab="me">${icon('settings')} تنظیمات اعلان‌ها</button>`+notifBody(list)''')
s=s.replace('پاداش‌ها، ارتقای سطح و پیام‌های مهم رو اینجا می‌بینی.',"${S.gameAlerts===false?'ثبت اعلان‌ها خاموش است.':'پیام‌های نبرد، صندوق و ارتقای پایگاه اینجا ثبت می‌شوند.'}")
s=s.replace('${fa(visitedCount())} مکان کشف‌شده','${fa(S.trophies)} کاپ').replace('کاشف','بازیکن').replace("sectionH('تنظیمات')","sectionH('تنظیمات جم‌پلی')").replace('isfahan-cityplay','jamplay')
s=s.replace("icon('dome')", "icon('swords')").replace('شهر قابل بازی','بازی و پایگاه')
s=s.replace("if(['home','city','club'].includes(tab))", "if(!['battle','base','me'].includes(tab))")
p.write_text(s)
p=Path('src/data/rules.js')
names=iter(['جوانه','نخلستان','چشمه','کوهستان','دژ جم','قلهٔ جم'])
s=p.read_text();a=s.index('const LEAGUES=');b=s.index('];',a)
p.write_text(s[:a]+re.sub("n:'[^']+'",lambda _:"n:'"+next(names)+"'",s[a:b])+s[b:])
for p in [*Path('src').rglob('*.js'),*Path('src').glob('*.html'),Path('scripts/build.mjs')]:
    s=p.read_text()
    if 'اصفهان' in s:
        p.write_text(s.replace('اصفهان — شهر قابل بازی','جم‌پلی').replace('اصفهان','جم‌پلی'))

# Drop unreachable screens from the renderer graph so the bundler can prune them.
p = Path('src/app/main.js')
s = p.read_text()
section('const RENDER={', '};', 'const RENDER={battle:renderBattle,base:renderBase,me:renderMe')
s=s.replace("home:readyItems().length>0,city:questReady()>0,menu:false,",'')
s=s.replace("if(TAB==='base'&&!activeCombat&&!BV.drag)","if(!document.hidden&&TAB==='base'&&!activeCombat&&!BV.drag)")
section(' reviewPosts();\n if(TAB===\'home\'){', ' updateDots();}', ''' for(const root of [$(`#scr-${TAB}`),$('#layer')]){
  if(!root)continue;
  for(const el of $$('[data-timer]',root)){
   const text=fmtDur((+el.dataset.timer-now())/1000);
   if(el.textContent!==text)el.textContent=text;
  }
 }
''')
s=s.replace("setInterval(tick,1000);", "setInterval(tick,1000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});")
p.write_text(s)
# Keep the image format probe, but never preload the skipped welcome illustration.
p=Path('src/index.html')
p.write_text(p.read_text().replace('<!--@ONBOARD_PRELOAD@-->','onboarded=true;<!--@ONBOARD_PRELOAD@-->'))
