"""Check the actual static artifact against source, before publishing Pages."""
from pathlib import Path
import re

source = Path('frontend')
stage = Path('.pages')
out = stage / 'out'
errors = []
assets = [p.relative_to(source / 'public') for p in (source / 'public').rglob('*') if p.is_file()]
for asset in assets:
    if not (out / asset).is_file():
        errors.append(f'missing asset: {asset}')

routes = set()
for page in (source / 'app').rglob('page.tsx'):
    route = page.parent.relative_to(source / 'app')
    # Pages hosts dynamic details as a query on the parent route.
    if route.name.startswith('['):
        route = route.parent
    routes.add(route)
    if not (out / route / 'index.html').is_file():
        errors.append(f'missing route: {route}')

for folder in ('app', 'components'):
    for path in (stage / folder).rglob('*.tsx'):
        for href in re.findall(r'\bhref="/([^"?#]*)', path.read_text()):
            if Path(href) not in routes and Path(href.removeprefix('Jam-Life2/')) not in assets:
                errors.append(f'{path}: no static destination for /{href}')

if errors:
    raise SystemExit('\n'.join(errors))
print(f'Checked {len(routes)} routes, {len(assets)} public assets and literal links.')
