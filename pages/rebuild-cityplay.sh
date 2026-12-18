#!/bin/bash
# Rebuild the standalone game from the repository owner's uploaded archive.
set -eu
root=$(pwd)
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
unzip -q Isfahan-Project-main.zip -d "$work"
cd "$work/Isfahan-Project-main"
npm ci --ignore-scripts --no-audit --no-fund
sed -i "1594s/load();applyPrefs()/load();S.onboarded=true;applyPrefs()/;1594s/go('home')/go('battle')/;1594s/initAutoUpdate({page:'app'});//" src/app/main.js
sed -i '/^initAutoUpdate(/d' src/features/{chop/game,admin/panel}.js
# JamPlay only exposes battle and base. Redirect legacy navigation intents.
sed -i "127c const TABS=[['battle','بازی','swords'],['base','پایگاه','castle']];" src/app/main.js
sed -i "163i\\ if(['home','city','club'].includes(tab)){tab='battle';sub=null}" src/app/main.js
sed -i '/\.nav-items{/s/repeat(5,/repeat(2,/' src/styles/{01-shell-controls,08-responsive-overrides}.css
python3 "$root/pages/brand-game.py"
SITE_URL=https://mrosram.github.io/Jam-Life2/cityplay/ npm run build
rm dist/{sw.js,sitemap.xml,robots.txt}
rm -rf "$root/frontend/public/cityplay"
cp -r dist "$root/frontend/public/cityplay"
